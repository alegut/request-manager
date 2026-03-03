import type { UIError } from './ui-error'
import { DomainError } from './domain-error'

export const mapDomainErrorToUIError = (error: unknown): UIError => {
  if (error instanceof DomainError) {
    switch (error.code) {
      case 'USER_NOT_FOUND':
        return {
          title: 'User not found',
          message: 'The requested user does not exist.',
        }

      case 'NETWORK_ERROR':
        return {
          title: 'Network error',
          message: 'Please check your connection.',
        }

      default:
        return {
          title: 'Error',
          message: error.message,
        }
    }
  }

  return {
    title: 'Unexpected error',
    message: 'Something went wrong',
  }
}
