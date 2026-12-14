import { createSharedComposable, useDebouncedRefHistory, useLocalStorage } from '@vueuse/core'
import { createDefaultTheme, normalizeTheme, type ThemeConfig } from '@nuxt-themes/core'

export type PreviewMode = 'light' | 'dark'
export type PreviewViewport = 'desktop' | 'tablet' | 'mobile'

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

/** Builder state shared by every panel: the theme being edited plus preview settings. */
export const useThemeBuilder = createSharedComposable(() => {
  const stored = useLocalStorage<ThemeConfig>('theme-builder:draft', createDefaultTheme(), {
    mergeDefaults: (value, defaults) => normalizeTheme({ ...defaults, ...value })
  })
  const theme = ref<ThemeConfig>(normalizeTheme(stored.value))
  watch(theme, value => (stored.value = value), { deep: true })

  const history = useDebouncedRefHistory(theme, { deep: true, debounce: 350, capacity: 200, clone: deepClone })

  const previewMode = useLocalStorage<PreviewMode>('theme-builder:mode', 'light')
  const viewport = ref<PreviewViewport>('desktop')
  const previewPage = useLocalStorage<string>('theme-builder:page', 'components')

  function load(input: Partial<ThemeConfig>) {
    theme.value = normalizeTheme(deepClone(input))
  }

  function reset() {
    theme.value = createDefaultTheme()
  }

  return { theme, history, previewMode, viewport, previewPage, load, reset }
})
