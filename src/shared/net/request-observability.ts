// src/shared/net/request-observability.ts

import type { RequestManagerDefaults, RequestMeta, ResponseMeta } from './request.types'

export const genId = () => {
  const nowMs = () => Date.now()
  const c = window.crypto as Crypto | undefined
  if (c?.randomUUID) return c.randomUUID()
  return `${nowMs()}-${Math.random().toString(16).slice(2)}`
}

export const startPerf = (
  defaults: RequestManagerDefaults | undefined,
  key: string,
  requestId: string,
) => {
  const perfPrefix = defaults?.perfMarkPrefix ?? 'rm'
  const markStart = `${perfPrefix}:${key}:${requestId}:start`
  const markEnd = `${perfPrefix}:${key}:${requestId}:end`

  try {
    performance.mark(markStart)
  } catch {
    // ignore
  }

  return { perfPrefix, markStart, markEnd }
}

export const endPerf = (
  perfPrefix: string,
  key: string,
  requestId: string,
  markStart: string,
  markEnd: string,
) => {
  try {
    performance.mark(markEnd)
    performance.measure(`${perfPrefix}:${key}:${requestId}`, markStart, markEnd)
  } catch {
    // ignore
  }
}

export const emitRequest = (defaults: RequestManagerDefaults | undefined, meta: RequestMeta) => {
  defaults?.onRequest?.(meta)
}

export const emitResponse = (defaults: RequestManagerDefaults | undefined, meta: ResponseMeta) => {
  defaults?.onResponse?.(meta)
}

export const emitError = (
  defaults: RequestManagerDefaults | undefined,
  err: import('./request.types').AppError,
  meta: RequestMeta,
) => {
  defaults?.onError?.(err, meta)
}
