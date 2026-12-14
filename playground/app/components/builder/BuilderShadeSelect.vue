<script setup lang="ts">
import { SHADES, type ShadeMap, type TokenValue } from '@nuxt-themes/core'

const props = defineProps<{ shades: ShadeMap, allowWhiteBlack?: boolean, icon?: string }>()
const model = defineModel<TokenValue>({ required: true })

const items = computed(() => [
  ...(props.allowWhiteBlack ? [{ label: 'white', value: 'white' as const }, { label: 'black', value: 'black' as const }] : []),
  ...SHADES.map(s => ({ label: String(s), value: s }))
])

const swatch = (v: TokenValue) => v === 'white' ? '#fff' : v === 'black' ? '#000' : props.shades[v]
</script>

<template>
  <USelect v-model="model" :items="items" size="sm" :icon="icon" class="w-full" :ui="{ content: 'min-w-28', base: 'ps-7 pe-6 text-xs', trailing: 'pe-1.5' }">
    <template #leading>
      <span class="block size-3 rounded-full ring-1 ring-black/10" :style="{ background: swatch(model) }" />
    </template>
    <template #item-leading="{ item }">
      <span class="block size-3 rounded-full ring-1 ring-black/10" :style="{ background: swatch(item.value) }" />
    </template>
  </USelect>
</template>
