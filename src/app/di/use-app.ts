import { inject } from 'vue'
import { AppContainerKey } from './app-container.key.ts'
import type { AppContainer } from './container'

export const useApp = (): AppContainer => {
  const container = inject(AppContainerKey)
  if (!container) throw new Error('AppContainer is not provided')
  return container
}
