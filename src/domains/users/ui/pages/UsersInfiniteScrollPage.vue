<!-- src/domains/users/ui/pages/UsersInfiniteScrollPage.vue -->

<script setup lang="ts">
import { useApp } from '@/app/di/use-app'

import UsersTable from '../components/UsersTable.vue'
import { usersTableColumns } from '../users-table.columns'
import { createUsersTableDatasource } from '../adapters/users-table.datasource'

const app = useApp()
const store = app.users.useUsersTableStore()

const datasource = createUsersTableDatasource(store)
</script>

<template>
  <div class="p-6 h-full flex flex-col">
    <h2 class="text-xl font-semibold mb-4">Users — Infinite Scroll</h2>

    <div class="flex-1 min-h-0">
      <UsersTable :columnDefs="usersTableColumns" :datasource="datasource" :cacheBlockSize="20" />
    </div>
  </div>
</template>
