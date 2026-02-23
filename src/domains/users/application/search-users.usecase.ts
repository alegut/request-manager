import type { UsersApi } from '../infrastructure/users.api'

export const createSearchUsersUseCase = (api: UsersApi) => {
  return {
    execute: (query: string) => api.search(query),
  }
}
