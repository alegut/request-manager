import type { UsersPageParams } from '../../domain/user-list.types'
import type { createUsersTableStore } from '../../store/users-table.store'

import { createInfiniteDatasource } from '@/shared/ag-grid/infinite-datasource'

type UsersTableStore = ReturnType<ReturnType<typeof createUsersTableStore>>

const toPageParams = (
  startRow: number,
  endRow: number,
): Pick<UsersPageParams, 'page' | 'pageSize'> => {
  const pageSize = Math.max(1, endRow - startRow)
  const page = Math.floor(startRow / pageSize) + 1
  return { page, pageSize }
}

export const createUsersTableDatasource = (store: UsersTableStore) => {
  return createInfiniteDatasource(async ({ startRow, endRow, signal }) => {
    // takeLatest на уровне домена: отменяем предыдущий usecase/request
    store.cancel()

    // если ag-Grid отменил запрос — отменяем usecase
    const onAbort = () => store.cancel()
    signal.addEventListener('abort', onAbort, { once: true })

    try {
      const { page, pageSize } = toPageParams(startRow, endRow)

      const domainParams: UsersPageParams = {
        page,
        pageSize,
        // sort/filters можно подключить позже, но контракт уже готов
      }

      await store.load(domainParams)

      if (store.state.status !== 'success') {
        throw new Error('Users table load failed')
      }

      return {
        rows: store.state.data.items,
        total: store.state.data.total,
      }
    } finally {
      signal.removeEventListener('abort', onAbort)
    }
  })
}
