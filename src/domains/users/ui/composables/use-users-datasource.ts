import { computed, onUnmounted } from 'vue'

import { createUsersInfiniteDatasource } from '../adapters/users-infinite.datasource'
import type { LoadUsersPageUseCase } from '../../application/load-users-page.usecase'

export const useUsersDatasource = (loadUsersPage: LoadUsersPageUseCase) => {
  const datasource = createUsersInfiniteDatasource({
    loadUsersPage,
  })

  onUnmounted(() => {
    datasource.destroy?.()
  })

  return {
    datasource: computed(() => datasource),
  }
}
