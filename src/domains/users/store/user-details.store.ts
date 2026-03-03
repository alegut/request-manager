import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User, UserId } from '../domain/user'
import type { LoadUserUseCase } from '../application/load-user.usecase'

export type UserDetailsState =
  | { status: 'idle' }
  | { status: 'loading'; id: UserId }
  | { status: 'success'; id: UserId; data: User }
  | { status: 'error'; id: UserId; error: string }

export const createUserDetailsStore = (deps: { loadUser: LoadUserUseCase }) => {
  return defineStore('userDetails', () => {
    const state = ref<UserDetailsState>({ status: 'idle' })

    const load = async (id: UserId) => {
      state.value = { status: 'loading', id }

      try {
        const data = await deps.loadUser.execute(id)

        // race protection
        if (state.value.status === 'loading' && state.value.id === id) {
          state.value = { status: 'success', id, data }
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unexpected error'

        if (state.value.status === 'loading' && state.value.id === id) {
          state.value = { status: 'error', id, error: message }
        }

        throw e
      }
    }

    const reset = () => {
      state.value = { status: 'idle' }
    }

    return { state, load, reset }
  })
}
