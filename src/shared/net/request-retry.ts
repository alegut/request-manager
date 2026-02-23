// src/shared/net/request-retry.ts

import type { RetryPolicy, AppError } from './request.types'

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export const retryExecute = async <T>(
  policy: RetryPolicy,
  toAppError: (e: unknown) => Promise<AppError>,
  attempt: () => Promise<T>,
): Promise<T> => {
  if (policy.kind === 'none') return attempt()

  const { maxAttempts, baseDelayMs, jitter } = policy
  let lastErr: unknown

  for (let i = 1; i <= maxAttempts; i++) {
    try {
      return await attempt()
    } catch (e) {
      lastErr = e
      const appErr = await toAppError(e)

      if (
        appErr.type === 'Abort' ||
        appErr.type === 'Timeout' ||
        appErr.type === 'RateLimited' ||
        appErr.type === 'CircuitOpen'
      ) {
        throw e
      }

      if (i === maxAttempts) throw e

      const exp = baseDelayMs * 2 ** (i - 1)
      const delay = jitter ? Math.floor(exp * (0.5 + Math.random())) : exp
      await sleep(delay)
    }
  }

  throw lastErr
}
