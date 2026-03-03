import { createInfiniteDatasource } from '@/shared/ag-grid/infinite-datasource'

import type { LoadUsersPageUseCase } from '../../application/load-users-page.usecase'
import type { User } from '../../domain/user'

type Params = {
  loadUsersPage: LoadUsersPageUseCase
}

export const createUsersInfiniteDatasource = (params: Params) => {
  const { loadUsersPage } = params

  return createInfiniteDatasource<User>(async ({ startRow, endRow }) => {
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
