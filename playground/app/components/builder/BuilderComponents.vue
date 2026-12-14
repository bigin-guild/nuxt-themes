<script setup lang="ts">
import * as uiThemes from '#build/ui'
import { applyRecipe, RECIPE_CATEGORIES, RECIPES, type RecipeCategory } from '@nuxt-themes/core'

type Template = {
  slots?: Record<string, string | string[]>
  base?: string | string[]
  variants?: Record<string, Record<string, unknown>>
  defaultVariants?: Record<string, unknown>
}

const { theme } = useThemeBuilder()
const templates = uiThemes as unknown as Record<string, Template>

const names = Object.keys(templates).filter(n => templates[n]?.slots || templates[n]?.base).sort()
const selected = ref('button')
const template = computed(() => templates[selected.value]!)

const items = computed(() => names.map(n => ({
  label: n,
  value: n,
  edited: !!theme.value.components[n] && (Object.keys(theme.value.components[n]!.slots ?? {}).length + Object.keys(theme.value.components[n]!.defaultVariants ?? {}).length) > 0
})))

const slots = computed(() => {
  const t = template.value
  const raw = t.slots ?? { base: t.base ?? '' }
  return Object.entries(raw).map(([name, cls]) => ({ name, cls: Array.isArray(cls) ? cls.join(' ') : String(cls ?? '') }))
})

/** Variant groups that can be picked as a default (skip boolean variants). */
const variantGroups = computed(() => Object.entries(template.value.variants ?? {})
  .map(([key, options]) => ({ key, options: Object.keys(options) }))
  .filter(g => !g.options.every(o => o === 'true' || o === 'false')))

const override = computed(() => theme.value.components[selected.value] ?? {})
const ensure = () => (theme.value.components[selected.value] ??= {})

function setVariant(key: string, value: string | undefined) {
  const dv = (ensure().defaultVariants ??= {})
  if (!value) delete dv[key]
  else dv[key] = value
}

function setSlot(name: string, value: string) {
  const s = (ensure().slots ??= {})
  if (!value.trim()) delete s[name]
  else s[name] = value
}

function resetComponent() {
  delete theme.value.components[selected.value]
}

const recipeGroups = (Object.keys(RECIPE_CATEGORIES) as RecipeCategory[]).map(category => ({
  label: RECIPE_CATEGORIES[category],
  recipes: RECIPES.filter(r => r.category === category)
}))

const editedCount = computed(() => items.value.filter(i => i.edited).length)
</script>

<template>
  <div>
    <BuilderPanel title="Recipes" :description="`${RECIPES.length} one-click tweaks layered onto component overrides. Combine freely; reset a component below to undo.`">
      <div v-for="g in recipeGroups" :key="g.label" class="space-y-1.5">
        <p class="text-[11px] font-semibold uppercase tracking-wide text-dimmed">
          {{ g.label }}
        </p>
        <div class="grid grid-cols-2 gap-1.5">
          <UTooltip v-for="r in g.recipes" :key="r.id" :text="r.description">
            <UButton size="xs" color="neutral" variant="outline" :label="r.label" icon="i-lucide-wand-sparkles" class="w-full" @click="applyRecipe(theme.components, r)" />
          </UTooltip>
        </div>
      </div>
    </BuilderPanel>

    <BuilderPanel title="Component overrides" :description="`app.config ui.{component}: default variants and extra slot classes. ${editedCount} component(s) edited.`">
      <div class="flex gap-2">
        <USelectMenu v-model="selected" :items="items" value-key="value" size="sm" class="flex-1" :search-input="{ placeholder: 'Search components…' }">
          <template #item-trailing="{ item }">
            <span v-if="item.edited" class="size-1.5 rounded-full bg-primary" />
          </template>
        </USelectMenu>
        <UTooltip text="Reset this component">
          <UButton icon="i-lucide-rotate-ccw" size="sm" color="neutral" variant="outline" aria-label="Reset component" @click="resetComponent" />
        </UTooltip>
      </div>

      <div v-if="variantGroups.length" class="grid grid-cols-2 gap-2">
        <BuilderField v-for="g in variantGroups" :key="g.key" :label="g.key" :hint="template.defaultVariants?.[g.key] ? `default: ${template.defaultVariants[g.key]}` : undefined">
          <USelect
            :model-value="override.defaultVariants?.[g.key]"
            :items="g.options"
            placeholder="Default"
            size="xs"
            class="w-full"
            @update:model-value="setVariant(g.key, $event as string)"
          >
            <template v-if="override.defaultVariants?.[g.key]" #trailing>
              <UButton icon="i-lucide-x" size="xs" color="neutral" variant="link" aria-label="Clear" @click.stop="setVariant(g.key, undefined)" />
            </template>
          </USelect>
        </BuilderField>
      </div>

      <div class="space-y-3">
        <p class="text-[11px] text-dimmed">
          Extra classes are merged with tailwind-merge: <code>rounded-full</code> replaces <code>rounded-md</code>.
        </p>
        <div v-for="slot in slots" :key="slot.name" class="space-y-1">
          <div class="flex items-center justify-between">
            <code class="text-xs font-semibold" :class="override.slots?.[slot.name] ? 'text-primary' : 'text-toned'">{{ slot.name }}</code>
          </div>
          <p v-if="slot.cls" class="line-clamp-2 font-mono text-[10px] leading-snug text-dimmed" :title="slot.cls">
            {{ slot.cls }}
          </p>
          <UInput
            :model-value="override.slots?.[slot.name] ?? ''"
            placeholder="Extra classes…"
            size="xs"
            class="w-full font-mono"
            @update:model-value="setSlot(slot.name, String($event))"
          />
        </div>
      </div>
    </BuilderPanel>
  </div>
</template>
