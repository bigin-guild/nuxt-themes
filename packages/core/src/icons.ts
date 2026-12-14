import type { IconSet } from './theme'

/**
 * Nuxt UI's icon keys (appConfig.ui.icons) mapped to each icon set.
 * Order: lucide, heroicons (outline), tabler, phosphor, fluent (20px regular).
 */
const TABLE: Record<string, [string, string, string, string, string]> = {
  arrowDown: ['arrow-down', 'arrow-down', 'arrow-down', 'arrow-down', 'arrow-down-20-regular'],
  arrowLeft: ['arrow-left', 'arrow-left', 'arrow-left', 'arrow-left', 'arrow-left-20-regular'],
  arrowRight: ['arrow-right', 'arrow-right', 'arrow-right', 'arrow-right', 'arrow-right-20-regular'],
  arrowUp: ['arrow-up', 'arrow-up', 'arrow-up', 'arrow-up', 'arrow-up-20-regular'],
  caution: ['circle-alert', 'exclamation-circle', 'alert-circle', 'warning-circle', 'error-circle-20-regular'],
  check: ['check', 'check', 'check', 'check', 'checkmark-20-regular'],
  chevronDoubleLeft: ['chevrons-left', 'chevron-double-left', 'chevrons-left', 'caret-double-left', 'chevron-double-left-20-regular'],
  chevronDoubleRight: ['chevrons-right', 'chevron-double-right', 'chevrons-right', 'caret-double-right', 'chevron-double-right-20-regular'],
  chevronDown: ['chevron-down', 'chevron-down', 'chevron-down', 'caret-down', 'chevron-down-20-regular'],
  chevronLeft: ['chevron-left', 'chevron-left', 'chevron-left', 'caret-left', 'chevron-left-20-regular'],
  chevronRight: ['chevron-right', 'chevron-right', 'chevron-right', 'caret-right', 'chevron-right-20-regular'],
  chevronUp: ['chevron-up', 'chevron-up', 'chevron-up', 'caret-up', 'chevron-up-20-regular'],
  close: ['x', 'x-mark', 'x', 'x', 'dismiss-20-regular'],
  copy: ['copy', 'document-duplicate', 'copy', 'copy', 'copy-20-regular'],
  copyCheck: ['copy-check', 'clipboard-document-check', 'copy-check', 'checks', 'clipboard-checkmark-20-regular'],
  dark: ['moon', 'moon', 'moon', 'moon', 'weather-moon-20-regular'],
  drag: ['grip-vertical', 'ellipsis-vertical', 'grip-vertical', 'dots-six-vertical', 're-order-dots-vertical-20-regular'],
  edit: ['pencil', 'pencil', 'pencil', 'pencil-simple', 'edit-20-regular'],
  ellipsis: ['ellipsis', 'ellipsis-horizontal', 'dots', 'dots-three', 'more-horizontal-20-regular'],
  error: ['circle-x', 'x-circle', 'circle-x', 'x-circle', 'dismiss-circle-20-regular'],
  external: ['arrow-up-right', 'arrow-up-right', 'arrow-up-right', 'arrow-up-right', 'arrow-up-right-20-regular'],
  eye: ['eye', 'eye', 'eye', 'eye', 'eye-20-regular'],
  eyeOff: ['eye-off', 'eye-slash', 'eye-off', 'eye-slash', 'eye-off-20-regular'],
  file: ['file', 'document', 'file', 'file', 'document-20-regular'],
  folder: ['folder', 'folder', 'folder', 'folder', 'folder-20-regular'],
  folderOpen: ['folder-open', 'folder-open', 'folder-open', 'folder-open', 'folder-open-20-regular'],
  hash: ['hash', 'hashtag', 'hash', 'hash', 'number-symbol-20-regular'],
  info: ['info', 'information-circle', 'info-circle', 'info', 'info-20-regular'],
  light: ['sun', 'sun', 'sun', 'sun', 'weather-sunny-20-regular'],
  loading: ['loader-circle', 'arrow-path', 'loader-2', 'circle-notch', 'spinner-ios-20-regular'],
  menu: ['menu', 'bars-3', 'menu-2', 'list', 'navigation-20-regular'],
  minus: ['minus', 'minus', 'minus', 'minus', 'subtract-20-regular'],
  panelClose: ['panel-left-close', 'chevron-double-left', 'layout-sidebar-left-collapse', 'sidebar-simple', 'panel-left-contract-20-regular'],
  panelOpen: ['panel-left-open', 'chevron-double-right', 'layout-sidebar-left-expand', 'sidebar', 'panel-left-expand-20-regular'],
  plus: ['plus', 'plus', 'plus', 'plus', 'add-20-regular'],
  reload: ['rotate-ccw', 'arrow-path', 'rotate', 'arrow-counter-clockwise', 'arrow-counterclockwise-20-regular'],
  search: ['search', 'magnifying-glass', 'search', 'magnifying-glass', 'search-20-regular'],
  stop: ['square', 'stop', 'square', 'stop', 'stop-20-regular'],
  star: ['star', 'star', 'star', 'star', 'star-20-regular'],
  success: ['circle-check', 'check-circle', 'circle-check', 'check-circle', 'checkmark-circle-20-regular'],
  system: ['monitor', 'computer-desktop', 'device-desktop', 'monitor', 'desktop-20-regular'],
  tip: ['lightbulb', 'light-bulb', 'bulb', 'lightbulb', 'lightbulb-20-regular'],
  trash: ['trash', 'trash', 'trash', 'trash', 'delete-20-regular'],
  upload: ['upload', 'arrow-up-tray', 'upload', 'upload-simple', 'arrow-upload-20-regular'],
  warning: ['triangle-alert', 'exclamation-triangle', 'alert-triangle', 'warning', 'warning-20-regular']
}

const ORDER: IconSet[] = ['lucide', 'heroicons', 'tabler', 'ph', 'fluent']

export const ICON_KEYS = Object.keys(TABLE)

export const ICON_SET_LABELS: Record<IconSet, string> = {
  lucide: 'Lucide',
  heroicons: 'Heroicons',
  tabler: 'Tabler',
  ph: 'Phosphor',
  fluent: 'Fluent'
}

export function iconsFor(set: IconSet, overrides: Record<string, string> = {}): Record<string, string> {
  const index = ORDER.indexOf(set)
  return Object.fromEntries(ICON_KEYS.map(key => [key, overrides[key] || `i-${set}-${TABLE[key]![index]}`]))
}

/**
 * Everyday app icons (named after Lucide) in the other sets, so previews and
 * examples can follow the theme's icon set. Order: heroicons, tabler, phosphor, fluent.
 */
const CONTENT: Record<string, [string, string, string, string]> = {
  'accessibility': ['hand-raised', 'accessible', 'wheelchair', 'accessibility-20-regular'],
  'arrow-right': ['arrow-right', 'arrow-right', 'arrow-right', 'arrow-right-20-regular'],
  'bell': ['bell', 'bell', 'bell', 'alert-20-regular'],
  'book-open': ['book-open', 'book', 'book-open', 'book-open-20-regular'],
  'chart-column': ['chart-bar', 'chart-bar', 'chart-bar', 'data-bar-vertical-20-regular'],
  'check': ['check', 'check', 'check', 'checkmark-20-regular'],
  'chevron-down': ['chevron-down', 'chevron-down', 'caret-down', 'chevron-down-20-regular'],
  'circle-check': ['check-circle', 'circle-check', 'check-circle', 'checkmark-circle-20-regular'],
  'circle-dollar-sign': ['currency-dollar', 'coin', 'currency-circle-dollar', 'money-20-regular'],
  'circle-x': ['x-circle', 'circle-x', 'x-circle', 'dismiss-circle-20-regular'],
  'cog': ['cog-6-tooth', 'settings', 'gear-six', 'settings-20-regular'],
  'credit-card': ['credit-card', 'credit-card', 'credit-card', 'payment-20-regular'],
  'download': ['arrow-down-tray', 'download', 'download-simple', 'arrow-download-20-regular'],
  'folder': ['folder', 'folder', 'folder', 'folder-20-regular'],
  'hexagon': ['cube', 'hexagon', 'hexagon', 'hexagon-20-regular'],
  'menu': ['bars-3', 'menu-2', 'list', 'navigation-20-regular'],
  'house': ['home', 'home', 'house', 'home-20-regular'],
  'inbox': ['inbox', 'inbox', 'tray', 'mail-inbox-20-regular'],
  'lock': ['lock-closed', 'lock', 'lock', 'lock-closed-20-regular'],
  'log-out': ['arrow-right-start-on-rectangle', 'logout', 'sign-out', 'sign-out-20-regular'],
  'moon': ['moon', 'moon', 'moon', 'weather-moon-20-regular'],
  'palette': ['swatch', 'palette', 'palette', 'color-20-regular'],
  'plus': ['plus', 'plus', 'plus', 'add-20-regular'],
  'refresh-cw': ['arrow-path', 'refresh', 'arrows-clockwise', 'arrow-sync-20-regular'],
  'rocket': ['rocket-launch', 'rocket', 'rocket-launch', 'rocket-20-regular'],
  'search': ['magnifying-glass', 'search', 'magnifying-glass', 'search-20-regular'],
  'settings': ['cog-6-tooth', 'settings', 'gear', 'settings-20-regular'],
  'shield-check': ['shield-check', 'shield-check', 'shield-check', 'shield-checkmark-20-regular'],
  'shopping-cart': ['shopping-cart', 'shopping-cart', 'shopping-cart', 'cart-20-regular'],
  'smile': ['face-smile', 'mood-smile', 'smiley', 'emoji-20-regular'],
  'sparkles': ['sparkles', 'sparkles', 'sparkle', 'sparkle-20-regular'],
  'terminal': ['command-line', 'terminal-2', 'terminal-window', 'window-console-20-regular'],
  'triangle-alert': ['exclamation-triangle', 'alert-triangle', 'warning', 'warning-20-regular'],
  'truck': ['truck', 'truck', 'truck', 'vehicle-truck-profile-20-regular'],
  'undo-2': ['arrow-uturn-left', 'arrow-back-up', 'arrow-u-up-left', 'arrow-undo-20-regular'],
  'user': ['user', 'user', 'user', 'person-20-regular'],
  'users': ['users', 'users', 'users', 'people-20-regular'],
  'zap': ['bolt', 'bolt', 'lightning', 'flash-20-regular']
}

/** An app icon in the given set, from its Lucide name (falls back to Lucide when unmapped). */
export function contentIcon(name: string, set: IconSet) {
  if (set === 'lucide') return `i-lucide-${name}`
  const mapped = CONTENT[name]?.[ORDER.indexOf(set) - 1]
  return mapped ? `i-${set}-${mapped}` : `i-lucide-${name}`
}
