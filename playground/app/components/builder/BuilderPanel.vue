<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <section class="space-y-3 border-b border-default px-4 py-4 last:border-b-0">
    <div>
      <h3 class="text-sm font-semibold text-highlighted">
        {{ title }}
      </h3>
      <p v-if="description" class="text-xs text-muted mt-0.5">
        {{ description }}
      </p>
    </div>
    <slot />
  </section>
</template>
