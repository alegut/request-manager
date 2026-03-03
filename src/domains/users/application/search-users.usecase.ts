import type { UsersApi } from '../infrastructure/users.api'
import { USERS_SEARCH_KEY } from '../infrastructure/users.api'
import type { RequestManager } from '@/shared/net/request-manager'
import { DomainError } from '@/shared/errors/domain-error'
import type {
  DebounceScheduler,
  CancelFn,
} from '@/shared/infrastructure/scheduler/debounce-scheduler'
import type { User } from '../domain/user'

export type SearchUsersUseCase = {
  execute: (query: string) => Promise<User[]>
  cancel: () => void
}

export const createSearchUsersUseCase = (deps: {
  api: UsersApi
  requestManager: RequestManager
  scheduler: DebounceScheduler
  delayMs?: number
}): SearchUsersUseCase => {
  const delay = deps.delayMs ?? 300

  let cancelScheduled: CancelFn | null = null

  const cancel = () => {
    if (cancelScheduled) {
      cancelScheduled()
      cancelScheduled = null
    }

    deps.requestManager.abort(USERS_SEARCH_KEY)
  }

  const execute: SearchUsersUseCase['execute'] = (query) =>
    new Promise<User[]>((resolve, reject) => {
      cancel()

      cancelScheduled = deps.scheduler.schedule(delay, async () => {
        try {
          const result = await deps.api.search(query)
          resolve(result)
        } catch {
          reject(
            new DomainError('Failed to search users', 'NETWORK_ERROR', {
              domain: 'users',
              useCase: 'searchUsers',
              params: { query },
            }),
          )
        }
      })
    })

  return { execute, cancel }
}
