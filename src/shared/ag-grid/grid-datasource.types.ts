import type { IGetRowsParams, IDatasource } from 'ag-grid-community'

export type GridPage<T> = {
  rows: T[]
  total?: number
}

export type GridLoadParams = {
  startRow: number
  endRow: number
  sortModel?: unknown
  filterModel?: unknown
}

export type GridLoader<T> = (params: GridLoadParams) => Promise<GridPage<T>>

export interface EnterpriseGridDatasource<T> extends IDatasource {
  destroy?: () => void
}
