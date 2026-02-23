<script setup lang="ts">
import { useRoute } from 'vue-router'
import { onMounted } from 'vue'
import { useUserDetailsStore } from '../store/user-details.store'

const store = useUserDetailsStore()
const route = useRoute()

onMounted(() => {
  void store.loadFromRouteParam(route.params.id)
})
</script>

<template>
  <div>
    <h2>User Details</h2>

    <div v-if="store.state.status === 'loading'">Loading...</div>

    <div v-else-if="store.state.status === 'error'">
      {{ store.state.error }}
    </div>

    <div v-else-if="store.state.status === 'success'">
      <p>{{ store.state.data.name }}</p>
      <p>{{ store.state.data.email }}</p>
    </div>
  </div>
</template>
