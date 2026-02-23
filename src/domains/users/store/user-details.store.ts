import { defineStore } from 'pinia'
import { ref, inject } from 'vue'
import type { User } from '../domain/user'
import { toUserId } from '../domain/user'
import { LoadUserUseCaseKey } from '../di/users.tokens'

export type UserDetailsState =
  | { status: 'idle' }
  | { status: 'loading'; id: number }
  | { status: 'success'; data: User }
  | { status: 'error'; error: string }

export const useUserDetailsStore = defineStore('userDetails', () => {
  const useCase = inject(LoadUserUseCaseKey)
  if (!useCase) throw new Error('LoadUserUseCase not provided')

  const state = ref<UserDetailsState>({ status: 'idle' })

  const loadFromRouteParam = async (raw: unknown) => {
    if (typeof raw !== 'string') {
      state.value = { status: 'error', error: 'Invalid route param' }
      return
    }

    const parsed = Number(raw)

    if (Number.isNaN(parsed)) {
      state.value = { status: 'error', error: 'Invalid user id' }
      return
    }

    const userId = toUserId(parsed)

    state.value = { status: 'loading', id: parsed }

    try {
      const data = await useCase.execute(userId)
      state.value = { status: 'success', data }
    } catch (e) {
      state.value = {
        status: 'error',
        error: e instanceof Error ? e.message : 'Unexpected error',
      }
    }
  }

  return { state, loadFromRouteParam }
})
