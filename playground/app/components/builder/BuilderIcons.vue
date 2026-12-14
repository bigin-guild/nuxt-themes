<script setup lang="ts">
import { ICON_KEYS, ICON_SET_LABELS, ICON_SETS, iconsFor } from '@nuxt-themes/core'

const { theme } = useThemeBuilder()

const SAMPLE = ['check', 'close', 'chevronDown', 'search', 'info', 'warning']
const search = ref('')

const resolved = computed(() => iconsFor(theme.value.icons.set, theme.value.icons.overrides))
const defaults = computed(() => iconsFor(theme.value.icons.set))
const keys = computed(() => ICON_KEYS.filter(k => k.toLowerCase().includes(search.value.toLowerCase())))

function setOverride(key: string, value: string) {
  const v = value.trim()
  if (!v || v === defaults.value[key]) delete theme.value.icons.overrides[key]
  else theme.value.icons.overrides[key] = v
}
</script>

<template>
  <div>
    <BuilderPanel title="Icon set" description="Maps every Nuxt UI icon (appConfig.ui.icons) to a set. The preview also switches its sample app icons; in your project, icons you write yourself (icon=&quot;i-lucide-…&quot;) keep their set. Non-Lucide sets need @iconify-json/{set}.">
      <div class="grid grid-cols-2 gap-2 [&>*:last-child:nth-child(odd)]:col-span-2">
        <button
          v-for="set in ICON_SETS"
          :key="set"
          type="button"
          class="rounded-md border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary"
          :class="theme.icons.set === set ? 'border-primary bg-primary/5' : 'border-default hover:bg-elevated/60'"
          @click="theme.icons.set = set"
        >
          <span class="text-sm font-medium text-highlighted">{{ ICON_SET_LABELS[set] }}</span>
          <span class="mt-1.5 flex gap-1.5 text-toned">
            <UIcon v-for="k in SAMPLE" :key="k" :name="iconsFor(set)[k]!" class="size-4" />
          </span>
        </button>
      </div>
    </BuilderPanel>

    <BuilderPanel title="Per-icon overrides" description="Any Iconify name, e.g. i-mdi-close. Leave empty to use the set.">
      <UInput v-model="search" icon="i-lucide-search" placeholder="Filter icons…" size="sm" class="w-full" />
      <div class="space-y-1">
        <div v-for="key in keys" :key="key" class="grid grid-cols-[1.25rem_8rem_minmax(0,1fr)] items-center gap-2">
          <UIcon :name="resolved[key]!" class="size-4" :class="theme.icons.overrides[key] ? 'text-primary' : 'text-toned'" />
          <code class="truncate text-xs text-toned" :title="key">{{ key }}</code>
          <UInput
            :model-value="theme.icons.overrides[key] ?? ''"
            :placeholder="defaults[key]"
            size="xs"
            class="w-full font-mono"
            @change="setOverride(key, ($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>
    </BuilderPanel>
  </div>
</template>
