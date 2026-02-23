<script setup lang="ts">
defineProps<{
  variant?: 'body' | 'muted' | 'title'
}>()

const variants = {
  body: 'text-base',
  muted: 'text-sm text-[rgb(var(--color-muted))]',
  title: 'text-xl font-semibold',
}
</script>

<template>
  <p :class="variants[variant ?? 'body']">
    <slot />
  </p>
</template>
