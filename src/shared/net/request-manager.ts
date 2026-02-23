// src/shared/net/request-manager.ts

import type {
  AppError,
  CircuitBreakerPolicy,
  ConcurrencyPolicy,
  RateLimitPolicy,
  RequestManagerDefaults,
  RequestMeta,
  RequestOptions,
  RetryPolicy,
} from './request.types'
import { MemoryCache } from './request-cache'
import { RateLimiter } from './request-rate-limit'
import { CircuitBreaker } from './request-circuit-breaker'
import { retryExecute } from './request-retry'
import { AuthSingleFlight, shouldRefreshAndRetry } from './request-auth'
import {
  emitError,
  emitRequest,
  emitResponse,
  endPerf,
  genId,
  startPerf,
} from './request-observability'

type InFlight = {
  promise: Promise<unknown>
  controller: AbortController
}

const nowMs = () => Date.now()

const buildUrl = (
  baseUrl: string | undefined,
  url: string,
  query?: RequestOptions<unknown>['query'],
) => {
  const isAbsolute = /^https?:\/\//i.test(url)

  const finalUrl = isAbsolute
    ? url
    : baseUrl
      ? `${baseUrl.replace(/\/$/, '')}/${url.replace(/^\//, '')}`
      : url

  if (!query) return finalUrl

  const u = new URL(finalUrl, window.location.origin)

  for (const [k, v] of Object.entries(query)) {
    if (v === null || v === undefined) continue
    u.searchParams.set(k, String(v))
  }

  return u.toString()
}

const isHttpError = (e: unknown): e is { __http: true; status: number; payload?: unknown } => {
  if (typeof e !== 'object' || e === null) return false
  const r = e as Record<string, unknown>
  return r.__http === true && typeof r.status === 'number'
}

const toAppError = async (e: unknown): Promise<AppError> => {
  if (e instanceof DOMException && e.name === 'AbortError') {
    return { type: 'Abort', message: 'Request aborted' }
  }
  if (e instanceof Error && e.message === 'RM_TIMEOUT') {
    return { type: 'Timeout', message: 'Request timeout' }
  }
  if (e instanceof Error && e.message === 'RM_CIRCUIT_OPEN') {
    return { type: 'CircuitOpen', message: 'Circuit breaker is open', retryAfterMs: 0 }
  }
  if (e instanceof Error && e.message === 'RM_RATE_LIMIT') {
    return { type: 'RateLimited', message: 'Rate limited', retryAfterMs: 0 }
  }
  if (e instanceof Error) return { type: 'Unknown', message: e.message }
  return { type: 'Unknown', message: 'Unknown error' }
}

export class RequestManager {
  private readonly defaults?: RequestManagerDefaults

  private inFlight = new Map<string, InFlight>()
  private queues = new Map<string, Promise<unknown>>() // tail promise per key

  private cache = new MemoryCache()
  private rateLimiter = new RateLimiter()
  private breaker = new CircuitBreaker()

  // ✅ init AFTER defaults is assigned (fixes TS2729)
  private auth: AuthSingleFlight

  constructor(defaults?: RequestManagerDefaults) {
    this.defaults = defaults
    this.auth = new AuthSingleFlight(this.defaults)
  }

  abort(key: string) {
    const inflight = this.inFlight.get(key)
    inflight?.controller.abort()
  }

  clearCache(prefix?: string) {
    if (!prefix) {
      this.cache.clearAll()
      return
    }
    this.cache.clearByPrefix(prefix)
  }

  async request<T>(opts: RequestOptions<T>): Promise<T> {
    const cachePolicy = opts.cache ?? { kind: 'no-cache' }
    const retry = opts.retry ?? ({ kind: 'none' } satisfies RetryPolicy)
    const rateLimit = opts.rateLimit ?? ({ kind: 'none' } satisfies RateLimitPolicy)
    const circuit = opts.circuitBreaker ?? ({ kind: 'none' } satisfies CircuitBreakerPolicy)

    const fullUrl = buildUrl(opts.baseUrl ?? this.defaults?.baseUrl, opts.url, opts.query)
    const cacheKey = `${opts.method}:${fullUrl}:${opts.key}`

    if (cachePolicy.kind === 'memory-ttl') {
      const cached = this.cache.get(cacheKey)
      const now = nowMs()

      if (cached && cached.expiresAt > now) {
        return cached.value as T
      }

      if (cached && cachePolicy.staleWhileRevalidate) {
        if (!cached.revalidate) {
          cached.revalidate = this.executeWithPolicy<T>(opts, fullUrl, retry, rateLimit, circuit)
            .then((val) => {
              this.cache.set(cacheKey, {
                value: val,
                expiresAt: nowMs() + cachePolicy.ttlMs,
                revalidate: null,
              })
              return val
            })
            .catch(() => {
              cached.revalidate = null
              return cached.value as T
            })
        }
        return cached.value as T
      }
    }

    const value = await this.executeWithPolicy<T>(opts, fullUrl, retry, rateLimit, circuit)

    if (cachePolicy.kind === 'memory-ttl') {
      this.cache.set(cacheKey, { value, expiresAt: nowMs() + cachePolicy.ttlMs, revalidate: null })
    }

    return value
  }

  private executeWithPolicy<T>(
    opts: RequestOptions<T>,
    fullUrl: string,
    retry: RetryPolicy,
    rateLimit: RateLimitPolicy,
    circuit: CircuitBreakerPolicy,
  ): Promise<T> {
    const key = opts.key

    const circuitCheck = this.breaker.check(key, circuit)
    if (!circuitCheck.ok) {
      const err: AppError = {
        type: 'CircuitOpen',
        message: 'Circuit breaker is open',
        retryAfterMs: circuitCheck.retryAfterMs,
      }
      emitError(this.defaults, err, {
        key,
        url: fullUrl,
        method: opts.method,
        requestId: 'n/a',
        correlationId: 'n/a',
      })
      return Promise.reject(err)
    }

    if (opts.concurrency?.kind === 'queue') {
      const tail = this.queues.get(key) ?? Promise.resolve()
      const next = tail
        .catch(() => undefined)
        .then(() => this.executeWithConcurrency<T>(opts, fullUrl, retry, rateLimit, circuit))
      this.queues.set(key, next)
      return next
    }

    return this.executeWithConcurrency<T>(opts, fullUrl, retry, rateLimit, circuit)
  }

  private executeWithConcurrency<T>(
    opts: RequestOptions<T>,
    fullUrl: string,
    retry: RetryPolicy,
    rateLimit: RateLimitPolicy,
    circuit: CircuitBreakerPolicy,
  ): Promise<T> {
    const key = opts.key
    const policy = opts.concurrency ?? ({ kind: 'dedupe' } satisfies ConcurrencyPolicy)

    const existing = this.inFlight.get(key)
    if (existing) {
      if (policy.kind === 'dedupe') return existing.promise as Promise<T>
      if (policy.kind === 'takeFirst') return existing.promise as Promise<T>
      if (policy.kind === 'takeLatest') existing.controller.abort()
    }

    const controller = new AbortController()
    const mergedSignal = this.mergeSignals(controller.signal, opts.signal)

    const promise = retryExecute<T>(retry, toAppError, async () =>
      this.executeOnce<T>(opts, fullUrl, mergedSignal, rateLimit, circuit),
    ).finally(() => {
      const cur = this.inFlight.get(key)
      if (cur?.controller === controller) this.inFlight.delete(key)
    })

    this.inFlight.set(key, { promise, controller })
    return promise
  }

  private mergeSignals(a: AbortSignal, b?: AbortSignal): AbortSignal {
    if (!b) return a
    if (b.aborted) {
      const c = new AbortController()
      c.abort()
      return c.signal
    }
    const c = new AbortController()
    const onAbort = () => c.abort()
    a.addEventListener('abort', onAbort, { once: true })
    b.addEventListener('abort', onAbort, { once: true })
    return c.signal
  }

  private async executeOnce<T>(
    opts: RequestOptions<T>,
    fullUrl: string,
    signal: AbortSignal,
    rateLimit: RateLimitPolicy,
    circuit: CircuitBreakerPolicy,
  ): Promise<T> {
    const method = opts.method
    const requestId = genId()
    const correlationId = requestId

    const meta: RequestMeta = { key: opts.key, url: fullUrl, method, requestId, correlationId }

    const rl = await this.rateLimiter.consume(opts.key, rateLimit)
    if (!rl.ok) {
      const err: AppError = {
        type: 'RateLimited',
        message: 'Rate limited',
        retryAfterMs: rl.retryAfterMs,
      }
      emitError(this.defaults, err, meta)
      throw err
    }

    const timeoutController = new AbortController()
    const timeoutMs = opts.timeoutMs
    const timeoutId =
      typeof timeoutMs === 'number'
        ? window.setTimeout(() => timeoutController.abort(), timeoutMs)
        : null
    const finalSignal = this.mergeSignals(signal, timeoutController.signal)

    const start = nowMs()
    const perf = startPerf(this.defaults, opts.key, requestId)

    emitRequest(this.defaults, meta)

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(this.defaults?.headers ?? {}),
        ...(opts.headers ?? {}),
      }

      const correlationHeader = this.defaults?.correlationIdHeader ?? 'x-correlation-id'
      const requestIdHeader = this.defaults?.requestIdHeader ?? 'x-request-id'
      headers[correlationHeader] = correlationId
      headers[requestIdHeader] = requestId

      const auth = this.defaults?.getAuthHeader?.()
      if (auth) headers.Authorization = auth

      let res = await fetch(fullUrl, {
        method,
        headers,
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
        signal: finalSignal,
      })

      if (shouldRefreshAndRetry(this.defaults, opts as RequestOptions<unknown>, res)) {
        const ok = await this.auth.refresh()
        if (ok) {
          const newHeaders = { ...headers }
          const newAuth = this.defaults?.getAuthHeader?.()
          if (newAuth) newHeaders.Authorization = newAuth

          res = await fetch(fullUrl, {
            method,
            headers: newHeaders,
            body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
            signal: finalSignal,
          })
        }
      }

      if (!res.ok) {
        let payload: unknown = undefined
        try {
          payload = await res.clone().json()
        } catch {
          // ignore
        }

        const durationMs = nowMs() - start
        emitResponse(this.defaults, { ...meta, ok: false, status: res.status, durationMs })

        this.breaker.record(opts.key, circuit, { ok: false })
        throw { __http: true as const, status: res.status, payload }
      }

      const parse = opts.parse ?? (async (r: Response) => (await r.json()) as T)
      const data = await parse(res)

      const durationMs = nowMs() - start
      emitResponse(this.defaults, { ...meta, ok: true, status: res.status, durationMs })

      this.breaker.record(opts.key, circuit, { ok: true })
      return data
    } catch (e: unknown) {
      if (timeoutController.signal.aborted) {
        const err: AppError = { type: 'Timeout', message: 'Request timeout' }
        emitError(this.defaults, err, meta)

        this.breaker.record(opts.key, circuit, { ok: false })
        throw new Error('RM_TIMEOUT')
      }

      if (isHttpError(e)) {
        const err: AppError = {
          type: 'Http',
          status: e.status,
          message: `HTTP ${e.status}`,
          payload: e.payload,
        }
        emitError(this.defaults, err, meta)
        throw err
      }

      const err = await toAppError(e)
      emitError(this.defaults, err, meta)

      if (err.type !== 'Abort') {
        this.breaker.record(opts.key, circuit, { ok: false })
      }

      throw err
    } finally {
      if (timeoutId !== null) window.clearTimeout(timeoutId)
      endPerf(perf.perfPrefix, opts.key, requestId, perf.markStart, perf.markEnd)
    }
  }
}
