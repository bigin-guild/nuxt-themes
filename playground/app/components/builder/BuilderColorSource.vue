<script setup lang="ts">
import {
  type ColorSource,
  generateShades,
  isValidColor,
  nearestShade,
  NEUTRAL_NAMES,
  PALETTE_NAMES,
  paletteShades,
  resolveShades,
  SEMANTIC_COLORS,
  type Shade,
  SHADES,
  toHex
} from '@nuxt-themes/core'

const props = defineProps<{ kind: 'color' | 'neutral', id: string }>()
const model = defineModel<ColorSource>({ required: true })

const RESERVED = new Set<string>([...SEMANTIC_COLORS, ...PALETTE_NAMES, ...NEUTRAL_NAMES, 'old-neutral', 'white', 'black', 'inherit', 'current', 'transparent'])

const names = computed(() => props.kind === 'neutral' ? NEUTRAL_NAMES : PALETTE_NAMES)
const shades = computed(() => resolveShades(model.value))
const tab = ref<'palette' | 'custom'>('palette')

const custom = reactive({ hex: '#6366f1', name: `custom-${props.id}`, anchor: 500 as Shade })

/* Follow the model when it changes from outside (library load, undo, shuffle, share link). */
watch(model, (m) => {
  if (m.type === 'custom') {
    custom.hex = m.hex
    custom.name = m.name
    custom.anchor = m.anchor ?? nearestShade(m.hex)
  }
  tab.value = m.type
}, { immediate: true })

const nameError = computed(() => {
  if (!/^[a-z][a-z0-9-]*$/.test(custom.name)) return 'Lowercase letters, digits and dashes'
  if (RESERVED.has(custom.name)) return `"${custom.name}" is reserved`
  return ''
})

function pickPalette(name: string) {
  model.value = { type: 'palette', name }
}

/** Rebuild the scale from the current hex and anchor (discards hand-tuned shades). */
function regenerate() {
  if (!isValidColor(custom.hex) || nameError.value) return
  const hex = toHex(custom.hex)
  model.value = { type: 'custom', name: custom.name, hex, anchor: custom.anchor, shades: generateShades(hex, custom.anchor) }
}

function setHex(value: string | undefined) {
  if (!value || !isValidColor(value)) return
  custom.hex = value
  custom.anchor = nearestShade(value)
  regenerate()
}

function setAnchor(value: Shade) {
  custom.anchor = value
  regenerate()
}

/** Renaming keeps the scale, including any hand-tuned shades. */
function setName(value: string) {
  custom.name = value.trim()
  if (model.value.type === 'custom' && !nameError.value) model.value = { ...model.value, name: custom.name }
}

function editShade(shade: Shade, hex: string) {
  if (model.value.type !== 'custom') return
  model.value = { ...model.value, shades: { ...model.value.shades, [shade]: hex } }
}

function setTab(value: string | number) {
  tab.value = value === 'custom' ? 'custom' : 'palette'
  if (tab.value === 'custom' && model.value.type === 'palette') setHex(toHex(shades.value[500]))
}
</script>

<template>
  <UPopover :content="{ align: 'start', side: 'right', sideOffset: 8 }">
    <button
      type="button"
      class="group flex h-8 w-full items-center gap-2 rounded-md border border-default px-2 text-left hover:bg-elevated/60 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span class="flex overflow-hidden rounded-sm ring-1 ring-default">
        <span v-for="s in SHADES" :key="s" class="h-5 w-[3px] sm:w-1.5" :style="{ background: shades[s] }" />
      </span>
      <span class="min-w-0 flex-1 truncate text-sm text-highlighted">{{ model.type === 'custom' ? model.hex : model.name }}</span>
      
      <UIcon name="i-lucide-chevron-right" class="hidden size-4 shrink-0 text-dimmed group-hover:text-muted sm:block" />
    </button>

    <template #content>
      <div class="w-80 p-3">
        <UTabs
          :model-value="tab"
          size="xs"
          :content="false"
          :items="[{ label: 'Tailwind', value: 'palette' }, { label: 'Custom hex', value: 'custom' }]"
          class="mb-3"
          @update:model-value="setTab"
        />

        <div v-if="tab === 'palette'" class="grid grid-cols-6 gap-1.5">
          <UTooltip v-for="name in names" :key="name" :text="name">
            <button
              type="button"
              :aria-label="name"
              class="aspect-square rounded-md ring-offset-2 ring-offset-(--ui-bg) focus-visible:outline-2 focus-visible:outline-primary"
              :class="model.type === 'palette' && model.name === name ? 'ring-2 ring-(--ui-text-highlighted)' : ''"
              :style="{ background: paletteShades(name)?.[kind === 'neutral' ? 600 : 500] }"
              @click="pickPalette(name)"
            />
          </UTooltip>
        </div>

        <div v-else class="space-y-3">
          <div class="flex gap-3">
            <UColorPicker :model-value="custom.hex" size="xs" @update:model-value="setHex" />
            <div class="flex-1 space-y-2">
              <UFormField label="Hex" size="xs">
                <UInput :model-value="custom.hex" class="w-full font-mono" @change="setHex(($event.target as HTMLInputElement).value)" />
              </UFormField>
              <UFormField label="Name" size="xs" :error="nameError || undefined" help="Becomes --color-{name}-*">
                <UInput :model-value="custom.name" class="w-full font-mono" @change="setName(($event.target as HTMLInputElement).value)" />
              </UFormField>
              <UFormField label="Base shade" size="xs">
                <USelect :model-value="custom.anchor" :items="SHADES.map(s => ({ label: String(s), value: s }))" class="w-full" @update:model-value="setAnchor($event as Shade)" />
              </UFormField>
            </div>
          </div>
          <div v-if="model.type === 'custom'">
            <p class="mb-1 text-xs text-muted">
              Generated scale · click a shade to fine-tune
            </p>
            <div class="grid grid-cols-11 gap-0.5">
              <label v-for="s in SHADES" :key="s" class="relative block cursor-pointer">
                <span class="block h-8 rounded-sm ring-1 ring-black/5" :style="{ background: model.shades[s] }" />
                <span class="block text-center text-[9px] text-dimmed">{{ s }}</span>
                <input
                  type="color"
                  class="absolute inset-0 opacity-0 cursor-pointer"
                  :value="toHex(model.shades[s])"
                  :aria-label="`Shade ${s}`"
                  @change="editShade(s, ($event.target as HTMLInputElement).value)"
                >
              </label>
            </div>
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>
