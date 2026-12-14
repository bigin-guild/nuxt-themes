<script setup lang="ts">
import { type SemanticColor, SEMANTIC_COLORS, SHADES, type ThemeConfig, TOKEN_GROUPS } from '@nuxt-themes/core'

const props = defineProps<{ theme: ThemeConfig, mode: 'light' | 'dark' }>()

/** Shade a scale uses as --ui-{color} in the current mode (none for neutral). */
const activeShade = (name: string) => name === 'neutral' ? undefined : props.theme.colors[name as SemanticColor][props.mode]

const scales = [...SEMANTIC_COLORS, 'neutral'] as const
/*
 * Full class names so Tailwind generates them. Inline `var(--radius-*)` would
 * not work: Tailwind only emits the theme variables that some utility uses.
 */
const radii = [
  { name: 'xs', factor: 0.5, class: 'rounded-xs' },
  { name: 'sm', factor: 1, class: 'rounded-sm' },
  { name: 'md', factor: 1.5, class: 'rounded-md' },
  { name: 'lg', factor: 2, class: 'rounded-lg' },
  { name: 'xl', factor: 3, class: 'rounded-xl' },
  { name: '2xl', factor: 4, class: 'rounded-2xl' },
  { name: '3xl', factor: 6, class: 'rounded-3xl' }
]
const px = (rem: number) => `${Math.round(rem * 16 * 10) / 10}px`
const tokenVar = (group: string, name: string) => name === 'default' ? `--ui-${group}` : `--ui-${group}-${name}`
</script>

<template>
  <UContainer class="py-8 space-y-10">
    <PreviewSection title="Color scales" :description="`--ui-color-{name}-{shade}. The outlined shade is --ui-{color} in ${mode} mode; the last swatch is that variable itself.`">
      <div class="space-y-2">
        <div v-for="name in scales" :key="name" class="flex items-center gap-2">
          <span class="w-16 shrink-0 truncate text-xs text-muted sm:w-20">{{ name }}</span>
          <div class="grid min-w-0 flex-1 grid-cols-11 gap-0.5 sm:gap-1">
            <div
              v-for="shade in SHADES"
              :key="shade"
              class="h-8 sm:h-10 rounded-sm flex items-end justify-center pb-0.5 text-[10px]"
              :class="[
                shade >= 500 ? 'text-white' : 'text-black',
                activeShade(name) === shade && 'ring-2 ring-offset-2 ring-offset-(--ui-bg) ring-(--ui-border-inverted) font-semibold'
              ]"
              :style="{ background: `var(--ui-color-${name}-${shade})` }"
              :title="`${name}-${shade}`"
            >
              <!-- too narrow for labels on phones: the scale reads 50 → 950 left to right -->
              <span class="hidden sm:inline">{{ shade }}</span>
            </div>
          </div>
          <div
            v-if="name !== 'neutral'"
            class="size-8 shrink-0 rounded-sm ring-1 ring-(--ui-border) sm:size-10"
            :style="{ background: `var(--ui-${name})` }"
            :title="`--ui-${name}`"
          />
          <div v-else class="size-8 shrink-0 sm:size-10" />
        </div>
      </div>
    </PreviewSection>

    <PreviewSection title="Neutral tokens">
      <div class="grid gap-6 md:grid-cols-3">
        <div v-for="(names, group) in TOKEN_GROUPS" :key="group" class="space-y-2">
          <p class="text-sm font-medium text-highlighted capitalize">
            {{ group }}
          </p>
          <div v-for="n in names" :key="n" class="flex items-center gap-3 rounded-md border border-default p-2">
            <div
              class="size-8 rounded-sm border border-default"
              :style="group === 'text' ? {} : group === 'bg' ? { background: `var(${tokenVar(group, n)})` } : { borderColor: `var(${tokenVar(group, n)})`, borderWidth: '3px' }"
            >
              <span v-if="group === 'text'" class="grid place-items-center size-full font-semibold" :style="{ color: `var(${tokenVar(group, n)})` }">Aa</span>
            </div>
            <code class="text-xs text-toned">{{ group }}-{{ n }}</code>
          </div>
        </div>
      </div>
    </PreviewSection>

    <PreviewSection title="Typography">
      <div class="space-y-3">
        <h1 class="text-3xl font-bold text-highlighted text-balance sm:text-4xl">
          The quick brown fox
        </h1>
        <h2 class="text-2xl font-semibold text-highlighted">
          Jumps over the lazy dog
        </h2>
        <p class="text-default max-w-prose">
          Body text uses <code class="font-mono text-sm px-1 py-0.5 rounded bg-elevated">--font-sans</code>. Headings can use a separate display font, and code uses the mono font. Tiếng Việt: Thiết kế giao diện đẹp và nhất quán.
        </p>
        <p class="text-muted text-sm">
          Muted secondary text. <a href="#" class="text-primary underline underline-offset-4">A link</a>.
        </p>
      </div>
    </PreviewSection>

    <PreviewSection title="Radius scale" description="Derived from --ui-radius.">
      <div class="flex flex-wrap gap-4">
        <div v-for="r in radii" :key="r.name" class="text-center">
          <div class="size-16 bg-primary/15 border border-primary" :class="r.class" />
          <p class="text-xs text-highlighted mt-1">
            {{ r.name }}
          </p>
          <p class="text-[10px] text-dimmed">
            {{ px(theme.radius * r.factor) }}
          </p>
        </div>
      </div>
    </PreviewSection>

    <PreviewSection title="Chart colors">
      <div class="grid grid-cols-6 gap-2">
        <div v-for="i in 6" :key="i" class="h-16 rounded-md flex items-end p-1.5 text-xs text-white font-medium" :style="{ background: `var(--ui-chart-${i})` }">
          chart-{{ i }}
        </div>
      </div>
    </PreviewSection>
  </UContainer>
</template>
