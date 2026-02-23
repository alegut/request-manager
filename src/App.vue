<script setup lang="ts">
import Toast from 'primevue/toast'
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import { inject, onMounted } from 'vue'
import { EnterpriseApiKey } from '@/app/di/tokens'

const toast = useToast()

const ping = () => {
  toast.add({ severity: 'success', summary: 'OK', detail: 'PrimeVue works', life: 2000 })
}

const api = inject(EnterpriseApiKey)
if (!api) throw new Error('No api')

onMounted(async () => {
  // любая публичная заглушка
  await api.call('query', { method: 'GET', url: 'https://httpbin.org/get' })
})
</script>

<template>
  <div class="min-h-screen p-6">
    <Toast />
    <Button label="Test PrimeVue" @click="ping" />
  </div>
</template>
