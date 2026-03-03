import { createApp } from 'vue'
import './app/styles/index.css'
import App from './App.vue'

import { router } from './app/router'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'

import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'

import { createAppContainer } from './app/di/container'
import { AppContainerKey } from './app/di/app-container.key'

ModuleRegistry.registerModules([AllCommunityModule])

const app = createApp(App)

const container = createAppContainer()

app.use(container.pinia)
app.use(router)
app.use(PrimeVue)
app.use(ToastService)

app.provide(AppContainerKey, container)

app.mount('#app')
