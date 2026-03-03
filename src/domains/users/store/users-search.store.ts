import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '../domain/user'
import type { SearchUsersUseCase } from '../application/search-users.usecase'

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'success'; query: string; data: User[] }
  | { status: 'error'; query: string; error: string }

export const createUsersSearchStore = (deps: { searchUsers: SearchUsersUseCase }) => {
  return defineStore('usersSearch', () => {
    const state = ref<SearchState>({ status: 'idle' })

    const search = async (query: string) => {
      if (!query.trim()) {
        state.value = { status: 'idle' }
        return
      }

      state.value = { status: 'loading', query }

      try {
        const data = await deps.searchUsers.execute(query)

        if (state.value.status === 'loading' && state.value.query === query) {
          state.value = { status: 'success', query, data }
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unexpected error'

        if (state.value.status === 'loading' && state.value.query === query) {
          state.value = { status: 'error', query, error: message }
        }

        throw e
      }
    }

    return { state, search }
  })
}
