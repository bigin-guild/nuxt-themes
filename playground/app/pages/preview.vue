<script setup lang="ts">
import type { ApplyMessage, PreviewPage } from '~/utils/messages'
import type { ThemeConfig } from '@nuxt-themes/core'

definePageMeta({ colorMode: 'light' })

const theme = ref<ThemeConfig>()
const mode = ref<'light' | 'dark'>('light')
const page = ref<PreviewPage>('components')

useApplyTheme(theme, mode)

const iconSet = usePreviewIconSet()
watch(() => theme.value?.icons.set, set => (iconSet.value = set ?? 'lucide'), { immediate: true })

function onMessage(event: MessageEvent<ApplyMessage>) {
  if (event.origin !== window.location.origin || event.data?.type !== 'theme-builder:apply') return
  theme.value = event.data.theme
  mode.value = event.data.mode
  page.value = event.data.page
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  window.parent?.postMessage({ type: 'theme-builder:ready' }, window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
  <div class="min-h-screen bg-default text-default">
    <!-- Re-mount on icon set change: the pages build their icon lists once, at setup. -->
    <template v-if="theme">
      <div :key="theme.icons.set" class="contents">
        <PreviewComponents v-if="page === 'components'" />
        <PreviewDashboard v-else-if="page === 'dashboard'" />
        <PreviewLanding v-else-if="page === 'landing'" />
        <PreviewTokens v-else :theme="theme" :mode="mode" />
      </div>
    </template>
  </div>
</template>
