// src/domains/users/application/load-users-page.usecase.ts

import type { UsersPageParams, UsersPageResult } from '../domain/user-list.types'

import type { UsersTableApi } from '../infrastructure/users.table.api'
import { UsersTableKeys } from '../infrastructure/users.table.keys'
import type { RequestManager } from '@/shared/net/request-manager'

export type LoadUsersPageUseCase = {
  execute: (params: UsersPageParams) => Promise<UsersPageResult>
  cancel: () => void
}

export const createLoadUsersPageUseCase = (deps: {
  api: UsersTableApi
  requestManager: RequestManager
}): LoadUsersPageUseCase => {
  /**
   * Позволяет отменить поток таблицы целиком.
   * Используем стабильный stream key.
   */
  const cancel = () => {
    deps.requestManager.abort(UsersTableKeys.stream())
  }

  const execute: LoadUsersPageUseCase['execute'] = async (params) => {
    /**
     * Application слой ничего не знает
     * о retry / cache / breaker —
     * это responsibility infrastructure.
     */
    return deps.api.getPage(params)
  }

  return { execute, cancel }
}
