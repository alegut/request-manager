import type { InjectionKey } from 'vue'
import type { UsersApi } from '../infrastructure/users.api'
import type { createSearchUsersUseCase } from '../application/search-users.usecase'
import type { createLoadUserUseCase } from '../application/load-user.usecase'
import type { LoadUsersPageUseCase } from '../application/load-users-page.usecase'

export const UsersApiKey: InjectionKey<UsersApi> = Symbol('UsersApi')

export type SearchUsersUseCase = ReturnType<typeof createSearchUsersUseCase>

export type LoadUserUseCase = ReturnType<typeof createLoadUserUseCase>

export const SearchUsersUseCaseKey: InjectionKey<SearchUsersUseCase> = Symbol('SearchUsersUseCase')

export const LoadUserUseCaseKey: InjectionKey<LoadUserUseCase> = Symbol('LoadUserUseCase')

export const LoadUsersPageUseCaseKey: InjectionKey<LoadUsersPageUseCase> =
  Symbol('LoadUsersPageUseCase')
