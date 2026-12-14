<script setup lang="ts">
import { normalizeTheme, slugify, type ThemeConfig } from '@nuxt-themes/core'

const { theme, load, reset } = useThemeBuilder()
const toast = useToast()

const { data: themes, refresh, status } = useFetch<{ name: string, description: string, theme: ThemeConfig }[]>('/api/themes', { default: () => [] })

const saving = ref(false)

async function save() {
  saving.value = true
  try {
    theme.value.name = slugify(theme.value.name)
    await $fetch(`/api/themes/${theme.value.name}`, { method: 'PUT', body: theme.value })
    toast.add({ title: `Saved themes/${theme.value.name}.json`, icon: 'i-lucide-check', color: 'success' })
    await refresh()
  }
  catch (error: any) {
    toast.add({ title: 'Save failed', description: error?.statusMessage ?? String(error), color: 'error' })
  }
  finally {
    saving.value = false
  }
}

async function remove(name: string) {
  if (!confirm(`Delete themes/${name}.json?`)) return
  await $fetch(`/api/themes/${name}`, { method: 'DELETE' })
  await refresh()
}

const fileInput = useTemplateRef('fileInput')

async function importFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    load(normalizeTheme(JSON.parse(await file.text())))
    toast.add({ title: `Imported ${file.name}`, icon: 'i-lucide-file-check' })
  }
  catch {
    toast.add({ title: 'Not a valid theme JSON file', color: 'error' })
  }
  finally {
    (event.target as HTMLInputElement).value = ''
  }
}

defineExpose({ save })
</script>

<template>
  <div>
    <BuilderPanel title="Current theme">
      <BuilderField label="Name" hint="themes/{name}.json">
        <UInput v-model="theme.name" size="sm" class="w-full font-mono" @blur="theme.name = slugify(theme.name)" />
      </BuilderField>
      <BuilderField label="Description">
        <UTextarea v-model="theme.description" :rows="2" autoresize size="sm" class="w-full" />
      </BuilderField>
      <div class="flex flex-wrap gap-2">
        <UButton icon="i-lucide-save" label="Save to library" size="sm" :loading="saving" @click="save" />
        <UButton icon="i-lucide-file-up" label="Import JSON" size="sm" color="neutral" variant="outline" @click="fileInput?.click()" />
        <UButton icon="i-lucide-eraser" label="Reset" size="sm" color="neutral" variant="ghost" @click="reset" />
        <input ref="fileInput" type="file" accept="application/json,.json" class="hidden" @change="importFile">
      </div>
    </BuilderPanel>

    <BuilderPanel title="Library" description="Themes saved in the repo's themes/ folder. Click one to load it.">
      <div v-if="status === 'pending'" class="space-y-2">
        <USkeleton v-for="i in 3" :key="i" class="h-14" />
      </div>
      <UEmpty v-else-if="!themes.length" icon="i-lucide-library" title="No saved themes" description="Save the current theme to start your library." size="sm" />
      <ul v-else class="space-y-1.5">
        <li v-for="t in themes" :key="t.name">
          <div
            class="group flex items-center gap-3 rounded-md border px-2.5 py-2 cursor-pointer transition-colors"
            :class="t.name === theme.name ? 'border-primary bg-primary/5' : 'border-default hover:bg-elevated/60'"
            role="button"
            tabindex="0"
            @click="load(t.theme)"
            @keydown.enter="load(t.theme)"
          >
            <BuilderThemeSwatch :theme="normalizeTheme(t.theme)" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-highlighted">
                {{ t.name }}
              </p>
              <p v-if="t.description" class="truncate text-xs text-muted">
                {{ t.description }}
              </p>
            </div>
            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="neutral"
              variant="ghost"
              class="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              :aria-label="`Delete ${t.name}`"
              @click.stop="remove(t.name)"
            />
          </div>
        </li>
      </ul>
    </BuilderPanel>
  </div>
</template>
