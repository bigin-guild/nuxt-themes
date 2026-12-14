import type { ThemeConfig } from '@nuxt-themes/core'

export const PREVIEW_PAGES = [
  { value: 'components', label: 'Components', icon: 'i-lucide-layout-grid' },
  { value: 'dashboard', label: 'Dashboard', icon: 'i-lucide-layout-dashboard' },
  { value: 'landing', label: 'Landing', icon: 'i-lucide-app-window' },
  { value: 'tokens', label: 'Tokens', icon: 'i-lucide-swatch-book' }
] as const

export type PreviewPage = typeof PREVIEW_PAGES[number]['value']

/** Parent → preview iframe. */
export interface ApplyMessage {
  type: 'theme-builder:apply'
  theme: ThemeConfig
  mode: 'light' | 'dark'
  page: PreviewPage
}

/** Preview iframe → parent, once it can receive themes. */
export interface ReadyMessage {
  type: 'theme-builder:ready'
}
