export abstract class AppError extends Error {
  abstract readonly type: string

  constructor(message: string) {
    super(message)
  }
}
