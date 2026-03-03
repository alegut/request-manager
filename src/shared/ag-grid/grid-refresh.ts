import type { GridApi } from 'ag-grid-community'

export type GridRefreshApi = {
  /** Refresh currently cached blocks in-place. Scroll position is preserved. */
  refresh(): void
  /** Purge all cached blocks and re-request from scratch. Equivalent to cache invalidation. */
  invalidate(): void
  /** Purge cache + go to row 0 / first page. Hard reset. */
  reload(): void
}

export const createGridRefreshApi = (getApi: () => GridApi | null): GridRefreshApi => {
  const refresh = (): void => {
    getApi()?.refreshInfiniteCache()
  }

  const invalidate = (): void => {
    getApi()?.purgeInfiniteCache()
  }

  const reload = (): void => {
    const api = getApi()
    if (!api) return

    api.purgeInfiniteCache()

    // In paginated mode, go to first page (no-op with a warning if pagination is off).
    // In non-paginated mode, scroll to the first row.
    try {
      api.paginationGoToFirstPage()
    } catch {
      // pagination is not active — scroll to top instead
      api.ensureIndexVisible(0)
    }
  }

  return { refresh, invalidate, reload }
}
