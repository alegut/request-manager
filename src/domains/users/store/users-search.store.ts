import { defineStore } from 'pinia'
import { ref, inject } from 'vue'
import type { User } from '../domain/user'
import { SearchUsersUseCaseKey } from '../di/users.tokens'

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'success'; query: string; data: User[] }
  | { status: 'error'; query: string; error: string }

export const useUsersSearchStore = defineStore('usersSearch', () => {
  const useCase = inject(SearchUsersUseCaseKey)
  if (!useCase) throw new Error('SearchUsersUseCase not provided')

  const state = ref<SearchState>({ status: 'idle' })

  const search = async (query: string) => {
    if (!query.trim()) {
      state.value = { status: 'idle' }
      return
    }

    state.value = { status: 'loading', query }

    try {
      const data = await useCase.execute(query)

      if (state.value.status === 'loading' && state.value.query === query) {
        state.value = { status: 'success', query, data }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unexpected error'

      if (state.value.status === 'loading' && state.value.query === query) {
        state.value = { status: 'error', query, error: msg }
      }
    }
  }

  return { state, search }
})
