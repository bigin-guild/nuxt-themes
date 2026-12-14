<script setup lang="ts">
import { generateExportFiles } from '@nuxt-themes/core'

const { theme } = useThemeBuilder()
const open = defineModel<boolean>('open', { default: false })

const files = computed(() => generateExportFiles(theme.value))
const active = ref('0')
const copied = ref(false)

const current = computed(() => files.value[Number(active.value)]!)

async function copy() {
  await navigator.clipboard.writeText(current.value.content)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}

function download(file = current.value) {
  const url = URL.createObjectURL(new Blob([file.content], { type: 'text/plain' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name })
  a.click()
  URL.revokeObjectURL(url)
}

function downloadAll() {
  files.value.forEach(f => download(f))
}
</script>

<template>
  <UModal v-model:open="open" title="Export theme" description="Copy these files into any Nuxt UI v4 project." :ui="{ content: 'sm:max-w-3xl', body: 'p-0 sm:p-0' }">
    <template #body>
      <UTabs
        v-model="active"
        :items="files.map((f, i) => ({ label: f.name, value: String(i) }))"
        :content="false"
        variant="link"
        size="sm"
        class="px-4 pt-2"
      />
      <div class="flex items-center justify-between gap-2 border-b border-default px-4 py-2">
        <code class="text-xs text-muted">{{ current.path }}</code>
        <div class="flex gap-1">
          <UButton :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'" :label="copied ? 'Copied' : 'Copy'" size="xs" color="neutral" variant="ghost" @click="copy" />
          <UButton icon="i-lucide-download" label="Download" size="xs" color="neutral" variant="ghost" @click="download()" />
        </div>
      </div>
      <pre class="max-h-[60vh] overflow-auto bg-muted px-4 py-3 text-xs leading-relaxed font-mono text-default"><code>{{ current.content }}</code></pre>
    </template>
    <template #footer>
      <p class="text-xs text-muted flex-1">
        Fonts in main.css are fetched by @nuxt/fonts automatically.
      </p>
      <UButton icon="i-lucide-package" label="Download all" @click="downloadAll" />
    </template>
  </UModal>
</template>
