<script setup lang="ts">
defineProps<{ label: string, hint?: string }>()
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-baseline justify-between gap-2">
      <span class="text-xs font-medium text-toned">{{ label }}</span>
      <span v-if="hint" class="text-[11px] text-dimmed truncate">{{ hint }}</span>
    </div>
    <slot />
  </div>
</template>
