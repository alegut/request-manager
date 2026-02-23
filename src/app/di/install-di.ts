import type { App } from 'vue'
import type { AppContainer } from './container'
import { EnterpriseApiKey, RequestManagerKey } from './tokens'

import {
  UsersApiKey,
  SearchUsersUseCaseKey,
  LoadUserUseCaseKey,
} from '@/domains/users/di/users.tokens'

export const installDI = (app: App, container: AppContainer) => {
  app.provide(RequestManagerKey, container.requestManager)
  app.provide(EnterpriseApiKey, container.enterpriseApi)

  app.provide(UsersApiKey, container.users.api)
  app.provide(SearchUsersUseCaseKey, container.users.searchUseCase)
  app.provide(LoadUserUseCaseKey, container.users.loadUseCase)
}
