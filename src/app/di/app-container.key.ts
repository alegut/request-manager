import type { InjectionKey } from 'vue'
import type { AppContainer } from './container'

export const AppContainerKey: InjectionKey<AppContainer> = Symbol('AppContainer')
