import { createGridDatasource } from '@/shared/ag-grid/create-grid-datasource'

import type { LoadUsersPageUseCase } from '../../application/load-users-page.usecase'

export const createUsersGridDatasource = (loadUsersPage: LoadUsersPageUseCase) => {
  return createGridDatasource(async ({ startRow, endRow }) => {
    const pageSize = endRow - startRow
    const page = Math.floor(startRow / pageSize)

    const result = await loadUsersPage.execute({
      page,
      pageSize,
    })

    return {
      rows: result.items,
      total: result.total,
    }
  })
}
