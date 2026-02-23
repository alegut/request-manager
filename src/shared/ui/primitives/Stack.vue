<script setup lang="ts">
defineProps<{
  direction?: 'row' | 'column'
  gap?: string
  align?: string
  justify?: string
}>()
</script>

<template>
  <div
    :class="[
      direction === 'row' ? 'flex flex-row' : 'flex flex-col',
      gap ?? 'gap-2',
      align ?? '',
      justify ?? '',
    ]"
  >
    <slot />
  </div>
</template>
