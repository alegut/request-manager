import type { UsersApi } from '../infrastructure/users.api'
import type { UserId } from '../domain/user'

export const createLoadUserUseCase = (api: UsersApi) => {
  return {
    execute: (id: UserId) => api.getById(id),
  }
}
