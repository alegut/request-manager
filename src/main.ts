import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './app/styles/index.css'
import App from './App.vue'
import router from './router'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import { installDI } from '@/app/di/install-di'
import { createAppContainer } from './app/di/container'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue)
app.use(ToastService)

const container = createAppContainer()

installDI(app, container)

app.mount('#app')
