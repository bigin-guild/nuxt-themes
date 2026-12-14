<script setup lang="ts">
import { resolveShades, type ThemeConfig } from '@nuxt-themes/core'

const props = defineProps<{ theme: ThemeConfig }>()
const chips = computed(() => [
  resolveShades(props.theme.colors.primary.source)[props.theme.colors.primary.light],
  resolveShades(props.theme.colors.secondary.source)[props.theme.colors.secondary.light],
  resolveShades(props.theme.colors.tertiary.source)[props.theme.colors.tertiary.light],
  resolveShades(props.theme.neutral)[800]
])
</script>

<template>
  <span class="grid grid-cols-2 size-8 shrink-0 overflow-hidden ring-1 ring-default" :style="{ borderRadius: `${Math.min(props.theme.radius * 2, 0.75)}rem` }">
    <span v-for="(c, i) in chips" :key="i" :style="{ background: c }" />
  </span>
</template>
