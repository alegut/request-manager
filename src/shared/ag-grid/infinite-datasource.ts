import type { IDatasource, IGetRowsParams } from 'ag-grid-community'

import { presentError } from '@/shared/errors/present-error'

export type InfiniteLoadParams = {
  startRow: number
  endRow: number
  sortModel: IGetRowsParams['sortModel']
  filterModel: IGetRowsParams['filterModel']
  signal: AbortSignal
}

export type InfiniteLoadResult<T> = {
  rows: T[]
  total?: number
}

export type InfiniteLoader<T> = (params: InfiniteLoadParams) => Promise<InfiniteLoadResult<T>>

export type EnterpriseInfiniteDatasource<T> = IDatasource & {
  destroy?: () => void
}

export const createInfiniteDatasource = <T>(
  loader: InfiniteLoader<T>,
): EnterpriseInfiniteDatasource<T> => {
  let destroyed = false
  let activeController: AbortController | null = null
  let requestSeq = 0

  const destroy = () => {
    destroyed = true
    activeController?.abort()
    activeController = null
  }

  const getRows = async (params: IGetRowsParams) => {
    if (destroyed) return

    // cancel previous request (takeLatest)
    activeController?.abort()

    const controller = new AbortController()
    activeController = controller

    requestSeq += 1
    const seq = requestSeq

    try {
      const result = await loader({
        startRow: params.startRow,
        endRow: params.endRow,
        sortModel: params.sortModel,
        filterModel: params.filterModel,
        signal: controller.signal,
      })

      // ignore stale responses
      if (destroyed || controller.signal.aborted || seq !== requestSeq) {
        return
      }

      params.successCallback(result.rows, result.total ?? -1)
    } catch (error) {
      if (destroyed || controller.signal.aborted || seq !== requestSeq) {
        return
      }

      presentError(error)
      params.failCallback()
    }
  }

  return {
    getRows,
    destroy,
  }
}
