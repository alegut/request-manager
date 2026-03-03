<script setup lang="ts">
import { useRoute } from 'vue-router'
import { onMounted } from 'vue'
import { useApp } from '@/app/di/use-app'
import { toUserId } from '@/domains/users/domain/user'

const route = useRoute()
const app = useApp()
const store = app.users.useUserDetailsStore()

onMounted(() => {
  const raw = route.params.id

  if (typeof raw !== 'string') {
    throw new Error('Invalid route param')
  }

  const parsed = Number(raw)

  if (Number.isNaN(parsed)) {
    throw new Error('Invalid user id')
  }

  const userId = toUserId(parsed)

  void store.load(userId)
})
</script>

<template>
  <div class="p-6">
    <h2 class="text-xl font-semibold mb-4">User Details</h2>

    <div v-if="store.state.status === 'loading'">Loading...</div>

    <div v-else-if="store.state.status === 'error'" class="text-red-600">
      {{ store.state.error }}
    </div>

    <div v-else-if="store.state.status === 'success'" class="space-y-2">
      <div><strong>ID:</strong> {{ store.state.data.id }}</div>

      <div><strong>Name:</strong> {{ store.state.data.name }}</div>

      <div><strong>Username:</strong> {{ store.state.data.username }}</div>

      <div><strong>Email:</strong> {{ store.state.data.email }}</div>
    </div>

    <div v-else>Idle</div>
  </div>
</template>
