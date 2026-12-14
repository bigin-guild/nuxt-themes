<script setup lang="ts">
import {
  contrast,
  contrastGrade,
  DEFAULT_TOKENS,
  resolveShades,
  resolveToken,
  TOKEN_GROUPS,
  type TokenKey
} from '@nuxt-themes/core'

const { theme } = useThemeBuilder()
const neutral = computed(() => resolveShades(theme.value.neutral))

const groups = Object.entries(TOKEN_GROUPS).map(([group, names]) => ({
  group,
  keys: names.map(n => `${group}-${n}` as TokenKey)
}))

function textContrast(key: TokenKey, mode: 'light' | 'dark') {
  const bgKey: TokenKey = key === 'text-inverted' ? 'bg-inverted' : 'bg-default'
  return contrast(resolveToken(theme.value.tokens[mode][key], neutral.value), resolveToken(theme.value.tokens[mode][bgKey], neutral.value))
}

const gradeColor = (ratio: number) => ({ 'AAA': 'success', 'AA': 'success', 'AA Large': 'warning', 'Fail': 'neutral' } as const)[contrastGrade(ratio)]

function resetTokens() {
  theme.value.tokens = structuredClone(DEFAULT_TOKENS)
}

const isChanged = (key: TokenKey, mode: 'light' | 'dark') => theme.value.tokens[mode][key] !== DEFAULT_TOKENS[mode][key]
</script>

<template>
  <div>
    <BuilderPanel title="Neutral tokens" description="Map each text, background and border token to a neutral shade, separately for light and dark mode. The ratio is against bg (inverted: against bg-inverted).">
      <template #default>
        <div class="flex justify-end -mt-1">
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-rotate-ccw" label="Reset to Nuxt UI defaults" @click="resetTokens" />
        </div>
        <div v-for="g in groups" :key="g.group" class="space-y-1.5">
          <p class="text-xs font-semibold uppercase tracking-wide text-dimmed">
            {{ g.group }}
          </p>
          <div class="grid grid-cols-[minmax(0,1fr)_5.25rem_5.25rem] items-center gap-x-1.5 gap-y-1.5 sm:grid-cols-[1fr_5.5rem_5.5rem] sm:gap-x-2">
            <span />
            <span class="text-[11px] text-dimmed flex items-center gap-1"><UIcon name="i-lucide-sun" /> Light</span>
            <span class="text-[11px] text-dimmed flex items-center gap-1"><UIcon name="i-lucide-moon" /> Dark</span>
            <template v-for="key in g.keys" :key="key">
              <div class="flex items-center gap-1.5 min-w-0">
                <code class="text-xs truncate" :title="key" :class="isChanged(key, 'light') || isChanged(key, 'dark') ? 'text-primary' : 'text-toned'">{{ key.replace('-default', '') }}</code>
              </div>
              <div class="space-y-0.5">
                <BuilderShadeSelect v-model="theme.tokens.light[key]" :shades="neutral" allow-white-black />
                <UBadge v-if="g.group === 'text'" size="sm" variant="soft" :color="gradeColor(textContrast(key, 'light'))" :label="textContrast(key, 'light').toFixed(1)" />
              </div>
              <div class="space-y-0.5">
                <BuilderShadeSelect v-model="theme.tokens.dark[key]" :shades="neutral" allow-white-black />
                <UBadge v-if="g.group === 'text'" size="sm" variant="soft" :color="gradeColor(textContrast(key, 'dark'))" :label="textContrast(key, 'dark').toFixed(1)" />
              </div>
            </template>
          </div>
        </div>
      </template>
    </BuilderPanel>
  </div>
</template>
