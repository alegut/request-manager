import { AppError } from './app-error'
import type { ErrorContext } from './error-context'

export class DomainError extends AppError {
  readonly type = 'DomainError'

  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: ErrorContext,
  ) {
    super(message)
  }
}
