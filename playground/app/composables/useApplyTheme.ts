import * as uiThemes from '#build/ui'
import { cleanOverride, generatePreviewCss, googleFontsUrl, iconsFor, type ThemeConfig } from '@nuxt-themes/core'

type ThemeTemplate = { defaultVariants?: Record<string, unknown> }

/**
 * Apply a theme to the current document at runtime: CSS variables, fonts,
 * icons and per-component app.config overrides. Used by the preview iframe.
 */
export function useApplyTheme(theme: Ref<ThemeConfig | undefined>, mode: Ref<'light' | 'dark'>) {
  const appConfig = useAppConfig() as unknown as { ui: Record<string, unknown> }
  const touched = new Set<string>()

  useHead(() => ({
    style: theme.value ? [{ id: 'theme-builder', innerHTML: generatePreviewCss(theme.value) }] : [],
    link: theme.value
      ? [{ rel: 'stylesheet' as const, href: googleFontsUrl([theme.value.fonts.sans, theme.value.fonts.mono, theme.value.fonts.heading]) }].filter(l => l.href)
      : []
  }))

  watch([theme, mode], ([t, m]) => {
    if (!t || import.meta.server) return

    const root = document.documentElement
    root.classList.toggle('dark', m === 'dark')
    root.classList.toggle('light', m === 'light')

    appConfig.ui.icons = iconsFor(t.icons.set, t.icons.overrides)

    // Global defaults (nuxt.config `ui.theme.defaultVariants`) are applied at
    // build time; emulate them per component, then layer per-component overrides.
    const next = new Map<string, Record<string, unknown>>()
    for (const [name, template] of Object.entries(uiThemes as Record<string, ThemeTemplate>)) {
      const dv = template.defaultVariants
      const defaults: Record<string, string> = {}
      if (dv?.color === 'primary' && t.defaults.color !== 'primary') defaults.color = t.defaults.color
      if (dv?.size === 'md' && t.defaults.size !== 'md') defaults.size = t.defaults.size
      const override = cleanOverride(name, t.components[name] ?? {}) as { defaultVariants?: Record<string, string> } | undefined
      const merged = { ...override, defaultVariants: { ...defaults, ...override?.defaultVariants } }
      if (override || Object.keys(merged.defaultVariants).length) next.set(name, merged)
    }
    for (const name of touched) {
      if (!next.has(name)) delete appConfig.ui[name]
    }
    touched.clear()
    for (const [name, value] of next) {
      appConfig.ui[name] = value
      touched.add(name)
    }
  }, { immediate: true, deep: true })
}
