import type { UsersApi } from '../infrastructure/users.api'
import type { UserId, User } from '../domain/user'

export type LoadUserUseCase = {
  execute: (id: UserId) => Promise<User>
}

export const createLoadUserUseCase = (api: UsersApi): LoadUserUseCase => {
  return {
    execute: (id: UserId) => api.getById(id),
  }
}
