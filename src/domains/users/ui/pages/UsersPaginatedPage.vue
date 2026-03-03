<!-- src/domains/users/ui/pages/UsersPaginatedPage.vue -->

<script setup lang="ts">
import { ref } from 'vue'

import { useApp } from '@/app/di/use-app'

import UsersTable from '../components/UsersTable.vue'
import { usersTableColumns } from '../users-table.columns'
import { createUsersTableDatasource } from '../adapters/users-table.datasource'

const app = useApp()

const store = app.users.useUsersTableStore()

const datasource = createUsersTableDatasource(store)

const tableRef = ref<InstanceType<typeof UsersTable> | null>(null)
</script>

<template>
  <div class="p-6 h-full flex flex-col">
    <h2 class="text-xl font-semibold mb-4">Users — Paginated Table</h2>

    <div class="flex gap-2 mb-4">
      <button
        class="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 rounded"
        @click="tableRef?.refresh()"
      >
        Refresh
      </button>
      <button
        class="px-3 py-1 text-sm bg-yellow-100 hover:bg-yellow-200 rounded"
        @click="tableRef?.invalidateCache()"
      >
        Invalidate cache
      </button>
      <button
        class="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 rounded"
        @click="tableRef?.reload()"
      >
        Reload
      </button>
    </div>

    <div class="flex-1 min-h-0">
      <UsersTable
        ref="tableRef"
        :columnDefs="usersTableColumns"
        :datasource="datasource"
        :pagination="true"
        :cacheBlockSize="20"
      />
    </div>
  </div>
</template>
