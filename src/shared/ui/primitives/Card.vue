<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary' | 'destructive'
}>()

const variants = {
  primary: 'bg-[rgb(var(--color-brand-500))] text-white hover:bg-[rgb(var(--color-brand-600))]',
  secondary: 'bg-[rgb(var(--color-surface))] text-[rgb(var(--color-text))]',
  destructive: 'bg-[rgb(var(--color-error))] text-white',
}
</script>

<template>
  <button
    :class="[
      'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors',
      variants[variant ?? 'primary'],
    ]"
  >
    <slot />
  </button>
</template>
