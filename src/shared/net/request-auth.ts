// src/shared/net/request-auth.ts

import type { RequestManagerDefaults, RequestOptions } from './request.types'

export class AuthSingleFlight {
  private refreshPromise: Promise<boolean> | null = null

  constructor(private readonly defaults?: Pick<RequestManagerDefaults, 'refreshAuth'>) {}

  async refresh(): Promise<boolean> {
    if (!this.defaults?.refreshAuth) return false
    if (this.refreshPromise) return this.refreshPromise

    this.refreshPromise = this.defaults
      .refreshAuth()
      .catch(() => false)
      .finally(() => {
        this.refreshPromise = null
      })

    return this.refreshPromise
  }
}

export const shouldRefreshAndRetry = (
  defaults: RequestManagerDefaults | undefined,
  opts: RequestOptions<unknown>,
  res: Response,
) => {
  const isAuthError = defaults?.isAuthError ?? ((r: Response) => r.status === 401)
  const shouldRetryAfterRefresh = defaults?.shouldRetryAfterRefresh ?? (() => true)

  return Boolean(defaults?.refreshAuth && isAuthError(res) && shouldRetryAfterRefresh(opts, res))
}
