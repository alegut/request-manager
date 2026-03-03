import type { UsersApi } from '../infrastructure/users.api'
import type { UserId, User } from '../domain/user'
import { DomainError } from '@/shared/errors/domain-error'

export type LoadUserUseCase = {
  execute: (id: UserId) => Promise<User>
}

export const createLoadUserUseCase = (api: UsersApi): LoadUserUseCase => {
  return {
    execute: async (id: UserId) => {
      try {
        return await api.getById(id)
      } catch {
        throw new DomainError('Failed to load user', 'USER_NOT_FOUND', {
          domain: 'users',
          useCase: 'loadUser',
          params: { id },
        })
      }
    },
  }
}
