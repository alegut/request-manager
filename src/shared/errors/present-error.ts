import { DomainError } from './domain-error'
import { mapDomainErrorToUIError } from './map-domain-error'

export const presentError = (error: unknown): void => {
  if (error instanceof DomainError) {
    console.error('DomainError', {
      code: error.code,
      message: error.message,
      context: error.context,
    })
  }

  const uiError = mapDomainErrorToUIError(error)

  alert(`${uiError.title}\n${uiError.message}`)
}
