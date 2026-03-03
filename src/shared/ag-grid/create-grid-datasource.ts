import type { IGetRowsParams } from 'ag-grid-community'

import type { EnterpriseGridDatasource, GridLoader } from './grid-datasource.types'
import { presentError } from '@/shared/errors/present-error'

export const createGridDatasource = <T>(loader: GridLoader<T>): EnterpriseGridDatasource<T> => {
  const getRows = async (params: IGetRowsParams) => {
    try {
      const result = await loader({
        startRow: params.startRow,
        endRow: params.endRow,
        sortModel: params.sortModel,
        filterModel: params.filterModel,
      })

      params.successCallback(result.rows, result.total ?? -1)
    } catch (error) {
      presentError(error)
      params.failCallback()
    }
  }

  return {
    getRows,
  }
}
