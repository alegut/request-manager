// src/shared/net/request.types.ts

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type ConcurrencyPolicy =
  | { kind: 'dedupe' } // join identical in-flight
  | { kind: 'takeLatest' } // abort previous in same key
  | { kind: 'takeFirst' } // ignore new while in-flight
  | { kind: 'queue' } // serialize per key

export type CachePolicy =
  | { kind: 'no-cache' }
  | { kind: 'memory-ttl'; ttlMs: number; staleWhileRevalidate?: boolean }

export type RetryPolicy =
  | { kind: 'none' }
  | { kind: 'exponential'; maxAttempts: number; baseDelayMs: number; jitter?: boolean }

export type RateLimitPolicy =
  | { kind: 'none' }
  | {
      kind: 'token-bucket'
      capacity: number // max burst
      refillPerSec: number // tokens per second
      scope: 'global' | 'per-key'
    }

export type CircuitBreakerPolicy =
  | { kind: 'none' }
  | {
      kind: 'standard'
      failureThreshold: number // open after N failures in a row
      openForMs: number // stay open for X ms
      halfOpenMaxSuccesses: number // close after N successes in half-open
    }

export type RequestOptions<T> = {
  key: string // REQUIRED: deterministic request key
  method: HttpMethod
  url: string
  query?: Record<string, string | number | boolean | null | undefined>
  headers?: Record<string, string>
  body?: unknown
  baseUrl?: string

  concurrency?: ConcurrencyPolicy // default: dedupe
  cache?: CachePolicy // default: no-cache
  retry?: RetryPolicy // default: none
  rateLimit?: RateLimitPolicy // default: none
  circuitBreaker?: CircuitBreakerPolicy // default: none

  timeoutMs?: number // optional hard timeout
  signal?: AbortSignal // optional external cancellation

  parse?: (res: Response) => Promise<T> // default: res.json()
}

export type AppError =
  | { type: 'Abort'; message: string }
  | { type: 'Timeout'; message: string }
  | { type: 'Http'; status: number; message: string; payload?: unknown }
  | { type: 'Network'; message: string }
  | { type: 'CircuitOpen'; message: string; retryAfterMs: number }
  | { type: 'RateLimited'; message: string; retryAfterMs: number }
  | { type: 'Unknown'; message: string }

export type RequestMeta = {
  key: string
  url: string
  method: HttpMethod
  requestId: string
  correlationId: string
}

export type ResponseMeta = RequestMeta & {
  ok: boolean
  status?: number
  durationMs: number
}

export type RequestManagerDefaults = {
  headers?: Record<string, string>
  baseUrl?: string

  // Auth
  getAuthHeader?: () => string | null // e.g. "Bearer xxx"
  isAuthError?: (res: Response) => boolean // default: status === 401
  refreshAuth?: () => Promise<boolean> // perform refresh, return success
  shouldRetryAfterRefresh?: (opts: RequestOptions<unknown>, res: Response) => boolean // default: true

  // Observability
  correlationIdHeader?: string // default: 'x-correlation-id'
  requestIdHeader?: string // default: 'x-request-id'
  onError?: (err: AppError, meta: RequestMeta) => void
  onRequest?: (meta: RequestMeta) => void
  onResponse?: (meta: ResponseMeta) => void

  // Optional performance marks prefix
  perfMarkPrefix?: string // default: 'rm'
}
