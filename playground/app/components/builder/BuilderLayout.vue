<script setup lang="ts">
import {
  DISPLAY_FONTS,
  MONO_FONTS,
  NEUTRAL_NAMES,
  PALETTE_NAMES,
  paletteShades,
  resolveChartColor,
  SANS_FONTS,
  SEMANTIC_COLORS,
  SHADES,
  SIZES
} from '@nuxt-themes/core'

const { theme } = useThemeBuilder()

const radii = [0, 0.125, 0.25, 0.375, 0.5, 0.75]
const defaultColors = [...SEMANTIC_COLORS, 'neutral'].map(c => ({ label: c, value: c }))
const chartColors: { label: string, value: string, swatch?: string }[] = [
  ...SEMANTIC_COLORS.map(c => ({ label: c, value: c })),
  ...[...PALETTE_NAMES, ...NEUTRAL_NAMES].map(c => ({ label: c, value: c, swatch: paletteShades(c)?.[500] }))
]
const swatchOf = (item: unknown) => (item as { swatch?: string } | null)?.swatch
const shadeItems = SHADES.map(s => ({ label: String(s), value: s }))

function fontItems(list: string[], current: string) {
  return [...new Set([current, ...list].filter(Boolean))]
}
</script>

<template>
  <div>
    <BuilderPanel title="Radius" description="--ui-radius; every rounded-* utility scales from it.">
      <div class="flex items-center gap-3">
        <USlider v-model="theme.radius" :min="0" :max="1.5" :step="0.0625" class="flex-1" />
        <UInputNumber v-model="theme.radius" :min="0" :max="3" :step="0.0625" size="xs" class="w-24" :format-options="{ minimumFractionDigits: 0, maximumFractionDigits: 4 }" />
      </div>
      <div class="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        <UButton
          v-for="r in radii"
          :key="r"
          size="xs"
          :color="theme.radius === r ? 'primary' : 'neutral'"
          :variant="theme.radius === r ? 'subtle' : 'outline'"
          :label="String(r)"
          class="justify-center"
          @click="theme.radius = r"
        />
      </div>
    </BuilderPanel>

    <BuilderPanel title="Typography" description="Any Google Font name works; type to add one. Heading font applies to h1–h6.">
      <BuilderField label="Sans (body)" hint="--font-sans">
        <UInputMenu v-model="theme.fonts.sans" :items="fontItems(SANS_FONTS, theme.fonts.sans)" create-item size="sm" class="w-full" @create="theme.fonts.sans = $event" />
      </BuilderField>
      <BuilderField label="Heading" hint="--font-heading (optional)">
        <UInputMenu v-model="theme.fonts.heading" :items="fontItems(DISPLAY_FONTS, theme.fonts.heading)" create-item placeholder="Same as body" size="sm" class="w-full" @create="theme.fonts.heading = $event">
          <template v-if="theme.fonts.heading" #trailing>
            <UButton icon="i-lucide-x" size="xs" color="neutral" variant="link" aria-label="Clear" @click.stop="theme.fonts.heading = ''" />
          </template>
        </UInputMenu>
      </BuilderField>
      <BuilderField label="Mono" hint="--font-mono (optional)">
        <UInputMenu v-model="theme.fonts.mono" :items="fontItems(MONO_FONTS, theme.fonts.mono)" create-item placeholder="System mono" size="sm" class="w-full" @create="theme.fonts.mono = $event">
          <template v-if="theme.fonts.mono" #trailing>
            <UButton icon="i-lucide-x" size="xs" color="neutral" variant="link" aria-label="Clear" @click.stop="theme.fonts.mono = ''" />
          </template>
        </UInputMenu>
      </BuilderField>
    </BuilderPanel>

    <BuilderPanel title="Layout">
      <div class="grid grid-cols-2 gap-3">
        <BuilderField label="Container" hint="rem">
          <UInputNumber v-model="theme.container" :min="40" :max="120" :step="2" size="sm" class="w-full" />
        </BuilderField>
        <BuilderField label="Header height" hint="rem">
          <UInputNumber v-model="theme.headerHeight" :min="2.5" :max="6" :step="0.25" size="sm" class="w-full" />
        </BuilderField>
      </div>
    </BuilderPanel>

    <BuilderPanel title="Global defaults" description="nuxt.config ui.theme.defaultVariants: applies to every component whose default is primary / md.">
      <div class="grid grid-cols-2 gap-3">
        <BuilderField label="Color">
          <USelect v-model="theme.defaults.color" :items="defaultColors" size="sm" class="w-full" />
        </BuilderField>
        <BuilderField label="Size">
          <USelect v-model="theme.defaults.size" :items="[...SIZES]" size="sm" class="w-full" />
        </BuilderField>
      </div>
    </BuilderPanel>

    <BuilderPanel title="Chart colors" description="--ui-chart-1…6, used by charts and the dashboard preview. Chart 1 left at primary 500/400 follows the primary color's own light/dark shade.">
      <div v-for="(chart, i) in theme.charts" :key="i" class="grid grid-cols-[1.25rem_minmax(0,1fr)_5.25rem_5.25rem] items-center gap-1.5 sm:gap-2">
        <span class="size-4 rounded-sm" :style="{ background: resolveChartColor(theme, chart, 'light', i) }" />
        <USelect v-model="chart.color" :items="chartColors" size="xs" class="w-full">
          <template #item-leading="{ item }">
            <span v-if="swatchOf(item)" class="block size-3 rounded-full" :style="{ background: swatchOf(item) }" />
          </template>
        </USelect>
        <USelect v-model="chart.light" :items="shadeItems" size="xs" icon="i-lucide-sun" />
        <USelect v-model="chart.dark" :items="shadeItems" size="xs" icon="i-lucide-moon" />
      </div>
    </BuilderPanel>
  </div>
</template>
