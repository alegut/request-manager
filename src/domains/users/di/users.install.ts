import type { App } from 'vue'
import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'

import { createUsersApi } from '../infrastructure/users.api'
import { createSearchUsersUseCase } from '../application/search-users.usecase'
import { createLoadUserUseCase } from '../application/load-user.usecase'
import { UsersApiKey, SearchUsersUseCaseKey, LoadUserUseCaseKey } from './users.tokens'

export const installUsersDomain = (
  app: App,
  deps: {
    enterpriseApi: EnterpriseApi
  },
) => {
  const api = createUsersApi(deps.enterpriseApi)

  app.provide(UsersApiKey, api)
  app.provide(SearchUsersUseCaseKey, createSearchUsersUseCase(api))
  app.provide(LoadUserUseCaseKey, createLoadUserUseCase(api))
}
