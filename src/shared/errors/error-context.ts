export type ErrorContext = {
  domain: string
  useCase?: string
  operation?: string
  params?: Record<string, unknown>
  requestId?: string
}
