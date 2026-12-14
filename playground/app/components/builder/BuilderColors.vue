<script setup lang="ts">
import {
  contrast,
  contrastGrade,
  customNameConflicts,
  resolveShades,
  resolveToken,
  SEMANTIC_COLORS,
  type Shade
} from '@nuxt-themes/core'

const { theme } = useThemeBuilder()

const neutral = computed(() => resolveShades(theme.value.neutral))
const conflicts = computed(() => customNameConflicts(theme.value))

/** Contrast of the solid-button label (text-inverted) on each color, and of the color on the page background. */
const checks = computed(() => SEMANTIC_COLORS.map((key) => {
  const c = theme.value.colors[key]
  const shades = resolveShades(c.source)
  const modes = (['light', 'dark'] as const).map((mode) => {
    const color = shades[c[mode]]
    const bg = resolveToken(theme.value.tokens[mode]['bg-default'], neutral.value)
    const label = resolveToken(theme.value.tokens[mode]['text-inverted'], neutral.value)
    return { mode, solid: contrast(label, color), onBg: contrast(color, bg) }
  })
  return { key, modes }
}))

const gradeColor = (ratio: number) => ({ 'AAA': 'success', 'AA': 'success', 'AA Large': 'warning', 'Fail': 'error' } as const)[contrastGrade(ratio)]

function swap(mode: 'light' | 'dark', key: typeof SEMANTIC_COLORS[number], value: Shade) {
  theme.value.colors[key][mode] = value
}
</script>

<template>
  <div>
    <BuilderPanel title="Semantic colors" description="Pick a Tailwind palette or generate one from any hex. Light / dark choose which shade becomes --ui-{color}.">
      <div class="grid grid-cols-[minmax(0,1fr)_4.75rem_4.75rem] items-center gap-x-1 sm:gap-x-1.5 gap-y-2">
        <span />
        <span class="flex items-center gap-1 text-[11px] text-dimmed"><UIcon name="i-lucide-sun" /> Light</span>
        <span class="flex items-center gap-1 text-[11px] text-dimmed"><UIcon name="i-lucide-moon" /> Dark</span>
        <template v-for="key in SEMANTIC_COLORS" :key="key">
          <div class="min-w-0">
            <p class="mb-1 text-xs font-medium text-toned">
              {{ key }}
            </p>
            <BuilderColorSource :id="key" v-model="theme.colors[key].source" kind="color" />
          </div>
          <BuilderShadeSelect
            class="self-end"
            :model-value="theme.colors[key].light"
            :shades="resolveShades(theme.colors[key].source)"
            @update:model-value="swap('light', key, $event as Shade)"
          />
          <BuilderShadeSelect
            class="self-end"
            :model-value="theme.colors[key].dark"
            :shades="resolveShades(theme.colors[key].source)"
            @update:model-value="swap('dark', key, $event as Shade)"
          />
        </template>
      </div>
      <UAlert
        v-if="conflicts.length"
        color="warning"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        :title="`Custom color name used twice: ${conflicts.join(', ')}`"
        description="Two custom colors share a name but have different scales. Rename one, or only the last will be exported."
      />
    </BuilderPanel>

    <BuilderPanel title="Neutral" description="Drives text, backgrounds and borders (see Tokens).">
      <BuilderColorSource id="neutral" v-model="theme.neutral" kind="neutral" />
    </BuilderPanel>

    <BuilderPanel title="Contrast check" description="WCAG ratio of the solid label on each color, and of the color on the page background.">
      <table class="w-full text-xs">
        <thead class="text-dimmed">
          <tr>
            <th class="py-1 text-left font-medium">
              Color
            </th>
            <th v-for="m in ['light', 'dark']" :key="m" colspan="2" class="py-1 text-left font-medium capitalize">
              {{ m }}
            </th>
          </tr>
          <tr class="text-[10px]">
            <th />
            <template v-for="m in 2" :key="m">
              <th class="text-left font-normal">
                label
              </th>
              <th class="text-left font-normal">
                on bg
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in checks" :key="row.key" class="border-t border-default">
            <td class="py-1.5 text-toned">
              {{ row.key }}
            </td>
            <template v-for="m in row.modes" :key="m.mode">
              <td><UBadge size="sm" variant="subtle" :color="gradeColor(m.solid)" :label="m.solid.toFixed(1)" /></td>
              <td><UBadge size="sm" variant="subtle" :color="gradeColor(m.onBg)" :label="m.onBg.toFixed(1)" /></td>
            </template>
          </tr>
        </tbody>
      </table>
      <p class="text-[11px] text-dimmed">
        ≥ 4.5 AA · ≥ 3 large text only. Raise the light shade (e.g. 600) or change text-inverted to fix low label contrast.
      </p>
    </BuilderPanel>
  </div>
</template>
