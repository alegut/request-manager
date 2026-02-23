import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'
import type { RequestManager } from '@/shared/net/request-manager'

import { RequestManager as RM } from '@/shared/net/request-manager'
import { TraceManager } from '@/shared/net/trace/trace-manager'
import { ContextualRequestManager } from '@/shared/net/trace/contextual-request-manager'
import { EnterpriseApi as EA } from '@/shared/net/api/enterprise-api'

import { createUsersApi } from '@/domains/users/infrastructure/users.api'
import { createSearchUsersUseCase } from '@/domains/users/application/search-users.usecase'
import { createLoadUserUseCase } from '@/domains/users/application/load-user.usecase'

export type AppContainer = {
  requestManager: RequestManager
  enterpriseApi: EnterpriseApi

  users: {
    api: ReturnType<typeof createUsersApi>
    searchUseCase: ReturnType<typeof createSearchUsersUseCase>
    loadUseCase: ReturnType<typeof createLoadUserUseCase>
  }
}

export const createAppContainer = (): AppContainer => {
  const trace = new TraceManager()

  const requestManager = new RM({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
  })

  const contextual = new ContextualRequestManager(requestManager, trace)
  const enterpriseApi = new EA(contextual)

  const usersApi = createUsersApi(enterpriseApi)

  return {
    requestManager,
    enterpriseApi,
    users: {
      api: usersApi,
      searchUseCase: createSearchUsersUseCase(usersApi),
      loadUseCase: createLoadUserUseCase(usersApi),
    },
  }
}
