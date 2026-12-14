<script setup lang="ts">
import { useMediaQuery, watchDebounced } from '@vueuse/core'
import { collectClasses, decodeTheme, encodeTheme, NEUTRAL_NAMES, PALETTE_NAMES, SANS_FONTS } from '@nuxt-themes/core'
import { PREVIEW_PAGES, type ApplyMessage } from '~/utils/messages'

useHead({ title: 'Nuxt UI Theme Builder' })

const { theme, history, previewMode, viewport, previewPage, load } = useThemeBuilder()
const toast = useToast()

const sections = [
  { value: 'colors', label: 'Colors', icon: 'i-lucide-palette' },
  { value: 'tokens', label: 'Tokens', icon: 'i-lucide-layers' },
  { value: 'style', label: 'Type & layout', icon: 'i-lucide-type' },
  { value: 'icons', label: 'Icons', icon: 'i-lucide-shapes' },
  { value: 'components', label: 'Components', icon: 'i-lucide-component' },
  { value: 'library', label: 'Library', icon: 'i-lucide-library' }
] as const
const section = ref<typeof sections[number]['value']>('colors')
const sectionLabel = computed(() => sections.find(s => s.value === section.value)!.label)

const viewports = [
  { value: 'desktop', icon: 'i-lucide-monitor', width: '100%' },
  { value: 'tablet', icon: 'i-lucide-tablet', width: '820px' },
  { value: 'mobile', icon: 'i-lucide-smartphone', width: '390px' }
] as const
const frameWidth = computed(() => viewports.find(v => v.value === viewport.value)!.width)

const exportOpen = ref(false)

/*
 * Below lg there is no room for settings and preview side by side: show one at
 * a time, switched from the bottom bar. The preview viewport toggles only make
 * sense when the preview has room to be resized, so they hide there too.
 */
const isWide = useMediaQuery('(min-width: 1024px)')
const smallView = ref<'edit' | 'preview'>('edit')
const showEditor = computed(() => isWide.value || smallView.value === 'edit')
const showPreview = computed(() => isWide.value || smallView.value === 'preview')
const pageItems = PREVIEW_PAGES.map(p => ({ label: p.label as string, value: p.value as string, icon: p.icon as string }))

/* ------------------------------------------------------------ preview link */

const frame = useTemplateRef<HTMLIFrameElement>('frame')
const ready = ref(false)

function send() {
  if (!ready.value || !frame.value?.contentWindow) return
  const message: ApplyMessage = {
    type: 'theme-builder:apply',
    theme: JSON.parse(JSON.stringify(theme.value)),
    mode: previewMode.value,
    page: previewPage.value as ApplyMessage['page']
  }
  frame.value.contentWindow.postMessage(message, window.location.origin)
}

function onMessage(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.data?.type !== 'theme-builder:ready') return
  ready.value = true
  send()
}

watch([theme, previewMode, previewPage], send, { deep: true })

/* Classes typed into component overrides must exist in the CSS: hand them to Tailwind. */
watchDebounced(() => collectClasses(theme.value.components), (classes) => {
  $fetch('/api/safelist', { method: 'POST', body: { classes } }).catch(() => {})
}, { debounce: 400, immediate: true })

/* ----------------------------------------------------------------- sharing */

async function share() {
  const url = `${window.location.origin}/#t=${await encodeTheme(theme.value)}`
  await navigator.clipboard.writeText(url)
  toast.add({ title: 'Share link copied', description: 'Anyone opening it gets this exact theme.', icon: 'i-lucide-link' })
}

/* Load a theme from a `#t=` share link, on first load and when one is pasted into an open builder tab. */
async function loadFromHash() {
  const match = window.location.hash.match(/^#t=(.+)$/)
  if (!match) return
  try {
    load(await decodeTheme(match[1]!))
    toast.add({ title: 'Theme loaded from link', icon: 'i-lucide-link' })
  }
  catch {
    toast.add({ title: 'Could not read the shared theme', color: 'error' })
  }
  window.history.replaceState(null, '', window.location.pathname)
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  window.addEventListener('hashchange', loadFromHash)
  loadFromHash()
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  window.removeEventListener('hashchange', loadFromHash)
})

/* ----------------------------------------------------------------- shuffle */

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!

function shuffle() {
  const primary = pick(PALETTE_NAMES)
  theme.value.colors.primary.source = { type: 'palette', name: primary }
  theme.value.colors.secondary.source = { type: 'palette', name: pick(PALETTE_NAMES.filter(p => p !== primary)) }
  theme.value.colors.tertiary.source = { type: 'palette', name: pick(PALETTE_NAMES.filter(p => p !== primary)) }
  theme.value.neutral = { type: 'palette', name: pick(NEUTRAL_NAMES) }
  theme.value.radius = pick([0, 0.125, 0.25, 0.375, 0.5, 0.75])
  theme.value.fonts.sans = pick(SANS_FONTS)
}

defineShortcuts({
  meta_z: () => history.undo(),
  meta_shift_z: () => history.redo(),
  meta_e: () => (exportOpen.value = true)
})
</script>

<template>
  <div class="flex h-dvh flex-col overflow-hidden bg-default">
    <!-- Top bar -->
    <header class="flex h-14 shrink-0 items-center gap-3 border-b border-default px-3">
      <div class="flex items-center gap-2 sm:pe-2">
        <UIcon name="i-lucide-swatch-book" class="size-5 text-primary" />
        <span class="hidden font-semibold text-highlighted xl:inline">Theme Builder</span>
      </div>
      <BuilderThemeSwatch :theme="theme" class="hidden sm:grid" />
      <UInput v-model="theme.name" variant="none" size="sm" class="hidden w-40 font-mono xl:block" aria-label="Theme name" />

      <UTabs
        v-model="previewPage"
        :items="pageItems"
        :content="false"
        size="xs"
        class="mx-auto hidden md:block"
      />
      <USelect
        v-model="previewPage"
        :items="pageItems"
        size="sm"
        variant="ghost"
        :icon="pageItems.find(p => p.value === previewPage)?.icon"
        class="w-36 md:hidden"
        aria-label="Preview page"
      />

      <div class="ms-auto flex items-center gap-0.5 sm:gap-1 md:ms-0">
        <UTooltip text="Undo" :kbds="['meta', 'z']">
          <UButton icon="i-lucide-undo-2" color="neutral" variant="ghost" size="sm" :disabled="!history.canUndo.value" aria-label="Undo" @click="history.undo()" />
        </UTooltip>
        <UTooltip text="Redo" :kbds="['meta', 'shift', 'z']">
          <UButton icon="i-lucide-redo-2" color="neutral" variant="ghost" size="sm" :disabled="!history.canRedo.value" aria-label="Redo" @click="history.redo()" />
        </UTooltip>
        <UTooltip text="Shuffle colors, radius and font">
          <UButton icon="i-lucide-dices" color="neutral" variant="ghost" size="sm" aria-label="Shuffle" class="hidden sm:inline-flex" @click="shuffle" />
        </UTooltip>
        <USeparator orientation="vertical" class="mx-1 hidden h-5 lg:block" />
        <UFieldGroup size="sm" class="hidden lg:inline-flex">
          <UButton
            v-for="v in viewports"
            :key="v.value"
            :icon="v.icon"
            color="neutral"
            :variant="viewport === v.value ? 'subtle' : 'outline'"
            :aria-label="`${v.value} preview`"
            :aria-pressed="viewport === v.value"
            @click="viewport = v.value"
          />
        </UFieldGroup>
        <UButton
          :icon="previewMode === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'"
          color="neutral"
          variant="outline"
          size="sm"
          :aria-label="`Preview in ${previewMode === 'dark' ? 'light' : 'dark'} mode`"
          @click="previewMode = previewMode === 'dark' ? 'light' : 'dark'"
        />
        <USeparator orientation="vertical" class="mx-1 hidden h-5 sm:block" />
        <UButton icon="i-lucide-link" label="Share" color="neutral" variant="outline" size="sm" aria-label="Share" :ui="{ label: 'hidden sm:inline' }" @click="share" />
        <UButton icon="i-lucide-download" label="Export" size="sm" aria-label="Export" :ui="{ label: 'hidden sm:inline' }" @click="exportOpen = true" />
      </div>
    </header>

    <div class="flex min-h-0 flex-1">
      <!-- Section rail -->
      <nav v-show="showEditor" class="flex w-14 shrink-0 flex-col items-center gap-1 border-e border-default py-2" aria-label="Theme sections">
        <UTooltip v-for="s in sections" :key="s.value" :text="s.label" :content="{ side: 'right' }">
          <UButton
            :icon="s.icon"
            :color="section === s.value ? 'primary' : 'neutral'"
            :variant="section === s.value ? 'soft' : 'ghost'"
            :aria-label="s.label"
            :aria-current="section === s.value ? 'page' : undefined"
            @click="section = s.value"
          />
        </UTooltip>
      </nav>

      <!-- Settings panel -->
      <aside v-show="showEditor" class="flex min-w-0 flex-1 flex-col border-default lg:w-[24rem] lg:flex-none lg:shrink-0 lg:border-e">
        <div class="flex h-11 shrink-0 items-center border-b border-default px-4">
          <h2 class="text-sm font-semibold text-highlighted">
            {{ sectionLabel }}
          </h2>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <BuilderColors v-if="section === 'colors'" />
          <BuilderTokens v-else-if="section === 'tokens'" />
          <BuilderLayout v-else-if="section === 'style'" />
          <BuilderIcons v-else-if="section === 'icons'" />
          <BuilderComponents v-else-if="section === 'components'" />
          <BuilderLibrary v-else />
        </div>
      </aside>

      <!-- Preview -->
      <!-- v-show, not v-if: the iframe must stay loaded to keep receiving the theme -->
      <main v-show="showPreview" class="relative min-w-0 flex-1 overflow-auto bg-muted">
        <div class="mx-auto h-full transition-[max-width] duration-300" :style="{ maxWidth: isWide ? frameWidth : '100%' }">
          <iframe
            ref="frame"
            src="/preview"
            title="Theme preview"
            class="size-full bg-white"
            :class="isWide && viewport !== 'desktop' && 'border-x border-default shadow-lg'"
          />
        </div>
        <div v-if="!ready" class="absolute inset-0 grid place-items-center bg-muted">
          <UIcon name="i-lucide-loader-circle" class="size-6 animate-spin text-muted" />
        </div>
      </main>
    </div>

    <!-- Small screens: switch between the settings and the preview -->
    <nav class="flex shrink-0 gap-1 border-t border-default p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="View">
      <UButton
        v-for="v in [{ value: 'edit', label: 'Edit', icon: 'i-lucide-sliders-horizontal' }, { value: 'preview', label: 'Preview', icon: 'i-lucide-eye' }] as const"
        :key="v.value"
        :icon="v.icon"
        :label="v.label"
        :color="smallView === v.value ? 'primary' : 'neutral'"
        :variant="smallView === v.value ? 'soft' : 'ghost'"
        :aria-pressed="smallView === v.value"
        class="flex-1 justify-center"
        @click="smallView = v.value"
      />
    </nav>

    <BuilderExport v-model:open="exportOpen" />
  </div>
</template>
