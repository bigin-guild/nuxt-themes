<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <section>
    <div class="mb-4">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ title }}
      </h2>
      <p v-if="description" class="text-sm text-muted">
        {{ description }}
      </p>
    </div>
    <slot />
  </section>
</template>
