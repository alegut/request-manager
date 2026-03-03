import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'
import type { RequestManager } from '@/shared/net/request-manager'

import { RequestManager as RM } from '@/shared/net/request-manager'
import { TraceManager } from '@/shared/net/trace/trace-manager'
import { ContextualRequestManager } from '@/shared/net/trace/contextual-request-manager'
import { EnterpriseApi as EA } from '@/shared/net/api/enterprise-api'

import { createUsersApi } from '@/domains/users/infrastructure/users.api'
import { createSearchUsersUseCase } from '@/domains/users/application/search-users.usecase'
import { createLoadUserUseCase } from '@/domains/users/application/load-user.usecase'

import { createWindowDebounceScheduler } from '@/shared/infrastructure/scheduler/window-debounce-scheduler'
import type { DebounceScheduler } from '../../shared/infrastructure/scheduler/debounce-scheduler'

import { createUsersTableApi } from '@/domains/users/infrastructure/users.table.api'
import { createLoadUsersPageUseCase } from '@/domains/users/application/load-users-page.usecase'
import { createUsersTableStore } from '@/domains/users/store/users-table.store'
import { type Pinia, createPinia, setActivePinia } from 'pinia'
import { createUsersSearchStore } from '@/domains/users/store/users-search.store'
import { createUserDetailsStore } from '@/domains/users/store/user-details.store'

export type AppContainer = {
  requestManager: RequestManager
  enterpriseApi: EnterpriseApi
  scheduler: DebounceScheduler
  pinia: Pinia

  users: {
    api: ReturnType<typeof createUsersApi>
    searchUseCase: ReturnType<typeof createSearchUsersUseCase>
    loadUseCase: ReturnType<typeof createLoadUserUseCase>
    tableApi: ReturnType<typeof createUsersTableApi>
    loadPageUseCase: ReturnType<typeof createLoadUsersPageUseCase>
    useUsersTableStore: ReturnType<typeof createUsersTableStore>
    useUsersSearchStore: ReturnType<typeof createUsersSearchStore>
    useUserDetailsStore: ReturnType<typeof createUserDetailsStore>
  }
}

export const createAppContainer = (): AppContainer => {
  const pinia = createPinia()
  setActivePinia(pinia)

  const trace = new TraceManager()

  const requestManager = new RM({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
  })

  const contextual = new ContextualRequestManager(requestManager, trace)
  const enterpriseApi = new EA(contextual)

  const scheduler = createWindowDebounceScheduler()

  const usersApi = createUsersApi(enterpriseApi)

  const searchUseCase = createSearchUsersUseCase({
    api: usersApi,
    requestManager,
    scheduler,
    delayMs: 500,
  })

  const loadUseCase = createLoadUserUseCase(usersApi)

  const usersTableApi = createUsersTableApi(enterpriseApi)
  const loadUsersPageUseCase = createLoadUsersPageUseCase({
    api: usersTableApi,
    requestManager,
  })

  const useUsersTableStore = createUsersTableStore({
    loadUsersPage: loadUsersPageUseCase,
  })

  const useUsersSearchStore = createUsersSearchStore({
    searchUsers: searchUseCase,
  })

  const useUserDetailsStore = createUserDetailsStore({
    loadUser: loadUseCase,
  })

  return {
    pinia,
    requestManager,
    enterpriseApi,
    scheduler,
    users: {
      api: usersApi,
      searchUseCase,
      loadUseCase,
      tableApi: usersTableApi,
      loadPageUseCase: loadUsersPageUseCase,
      useUsersTableStore,
      useUsersSearchStore,
      useUserDetailsStore,
    },
  }
}
