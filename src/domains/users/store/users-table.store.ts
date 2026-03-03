import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UsersPageParams, UsersPageResult } from '../domain/user-list.types'
import type { LoadUsersPageUseCase } from '../application/load-users-page.usecase'

export type UsersTableState =
  | { status: 'idle' }
  | { status: 'loading'; params: UsersPageParams }
  | { status: 'success'; params: UsersPageParams; data: UsersPageResult }
  | { status: 'error'; params: UsersPageParams; error: string }

export const createUsersTableStore = (deps: { loadUsersPage: LoadUsersPageUseCase }) => {
  return defineStore('usersTable', () => {
    const state = ref<UsersTableState>({ status: 'idle' })

    const load = async (params: UsersPageParams) => {
      state.value = { status: 'loading', params }

      try {
        const result = await deps.loadUsersPage.execute(params)

        if (state.value.status === 'loading' && shallowParamsEqual(state.value.params, params)) {
          state.value = { status: 'success', params, data: result }
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unexpected error'

        if (state.value.status === 'loading' && shallowParamsEqual(state.value.params, params)) {
          state.value = { status: 'error', params, error: message }
        }

        throw e
      }
    }

    const cancel = () => {
      deps.loadUsersPage.cancel()
    }

    return { state, load, cancel }
  })
}

const shallowParamsEqual = (a: UsersPageParams, b: UsersPageParams): boolean => {
  return (
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    JSON.stringify(a.sort ?? null) === JSON.stringify(b.sort ?? null) &&
    JSON.stringify(a.filters ?? null) === JSON.stringify(b.filters ?? null)
  )
}
