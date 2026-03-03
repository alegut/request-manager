<script setup lang="ts">
import { AgGridVue } from 'ag-grid-vue3'
import { shallowRef, watch, onUnmounted } from 'vue'

import type { ColDef, GridApi, GridReadyEvent, IDatasource } from 'ag-grid-community'
import { createGridRefreshApi } from '@/shared/ag-grid/grid-refresh'

type DestroyableDatasource = IDatasource & {
  destroy?: () => void
}

const props = defineProps<{
  columnDefs: ColDef[]
  datasource: DestroyableDatasource
  pagination?: boolean
  cacheBlockSize?: number
}>()

const gridApi = shallowRef<GridApi | null>(null)
let currentDatasource: DestroyableDatasource | null = null

const setDatasource = (datasource: DestroyableDatasource) => {
  if (!gridApi.value) return

  currentDatasource?.destroy?.()

  currentDatasource = datasource
  gridApi.value.setGridOption('datasource', datasource)
}

const onGridReady = (event: GridReadyEvent) => {
  gridApi.value = event.api
  setDatasource(props.datasource)
}

watch(
  () => props.datasource,
  (ds) => {
    if (!gridApi.value) return
    setDatasource(ds)
  },
)

onUnmounted(() => {
  currentDatasource?.destroy?.()
  gridApi.value?.destroy()
})

const { refresh, invalidate, reload } = createGridRefreshApi(() => gridApi.value)

defineExpose({
  refresh,
  invalidateCache: invalidate,
  reload,
})
</script>

<template>
  <div class="ag-theme-alpine h-full w-full">
    <AgGridVue
      class="h-full w-full"
      rowModelType="infinite"
      :columnDefs="columnDefs"
      :cacheBlockSize="cacheBlockSize ?? 20"
      :pagination="pagination ?? false"
      :paginationPageSize="cacheBlockSize ?? 20"
      :paginationPageSizeSelector="[5, 10, 20, 50, 100]"
      theme="legacy"
      @grid-ready="onGridReady"
    />
  </div>
</template>
