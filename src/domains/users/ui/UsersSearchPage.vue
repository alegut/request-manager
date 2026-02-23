<script setup lang="ts">
import { useUsersSearchStore } from '../store/users-search.store'

const store = useUsersSearchStore()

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
        {{ u.name }}
      </li>
    </ul>
  </div>
</template>
