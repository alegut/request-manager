<script setup lang="ts">
import { useApp } from '@/app/di/use-app'

const app = useApp()
const store = app.users.useUsersSearchStore()

const onInput = (e: Event) => {
  const value = (e.target as HTMLInputElement).value
  void store.search(value)
}
</script>

<template>
  <div>
    <h2>Users Search</h2>

    <input @input="onInput" placeholder="Search users..." />

    <div v-if="store.state.status === 'loading'">Loading...</div>

    <ul v-if="store.state.status === 'success'">
      <li v-for="u in store.state.data" :key="u.id">
        <RouterLink :to="`/users/${u.id}`">
          {{ u.name }}
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
