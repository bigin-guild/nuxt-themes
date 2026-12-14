import { iconsFor } from './icons'
import {
  chartFollowsPrimary, createDefaultTheme, DEFAULT_TOKENS, resolveShades, SEMANTIC_COLORS, SHADES,
  type ColorSource, type ComponentOverride, type ThemeConfig, type TokenKey, type TokenValue
} from './theme'

const DEFAULT = createDefaultTheme()

export function fontStack(name: string, kind: 'sans' | 'mono') {
  const fallback = kind === 'mono'
    ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
    : 'system-ui, sans-serif'
  return `'${name}', ${fallback}`
}

/** The color name Nuxt UI's app.config expects for a source. */
function colorName(source: ColorSource) {
  return source.name
}

function tokenVar(key: TokenKey) {
  const [group, name] = key.split('-') as [string, string]
  return name === 'default' ? `--ui-${group}` : `--ui-${group}-${name}`
}

function tokenExportValue(value: TokenValue) {
  if (value === 'white') return 'var(--color-white)'
  if (value === 'black') return 'var(--color-black)'
  return `var(--ui-color-neutral-${value})`
}

function chartExportValue(theme: ThemeConfig, index: number, mode: 'light' | 'dark') {
  const chart = theme.charts[index]!
  const shade = chart[mode]
  if ((SEMANTIC_COLORS as readonly string[]).includes(chart.color)) {
    return `var(--ui-color-${chart.color}-${shade})`
  }
  return `var(--color-${chart.color}-${shade})`
}

function chartIsDefault(theme: ThemeConfig, index: number) {
  const a = theme.charts[index]!
  const b = DEFAULT.charts[index]!
  return a.color === b.color && a.light === b.light && a.dark === b.dark
}

function customSources(theme: ThemeConfig) {
  const map = new Map<string, Extract<ColorSource, { type: 'custom' }>>()
  for (const key of SEMANTIC_COLORS) {
    const s = theme.colors[key].source
    if (s.type === 'custom') map.set(s.name, s)
  }
  if (theme.neutral.type === 'custom') map.set(theme.neutral.name, theme.neutral)
  return [...map.values()]
}

/** Names used by more than one custom color with different shades. */
export function customNameConflicts(theme: ThemeConfig) {
  const seen = new Map<string, string>()
  const conflicts = new Set<string>()
  const all = [...SEMANTIC_COLORS.map(k => theme.colors[k].source), theme.neutral]
  for (const s of all) {
    if (s.type !== 'custom') continue
    const sig = JSON.stringify(s.shades)
    if (seen.has(s.name) && seen.get(s.name) !== sig) conflicts.add(s.name)
    seen.set(s.name, sig)
  }
  return [...conflicts]
}

/* ------------------------------------------------------------- preview CSS */

/**
 * CSS applied inside the preview iframe. Every value is concrete, so it works
 * without the build step that `@theme` and app.config colors need.
 */
export function generatePreviewCss(theme: ThemeConfig) {
  const root: string[] = []
  const light: string[] = []
  const dark: string[] = []

  for (const key of SEMANTIC_COLORS) {
    const c = theme.colors[key]
    const shades = resolveShades(c.source)
    for (const shade of SHADES) root.push(`--ui-color-${key}-${shade}: ${shades[shade]};`)
    light.push(`--ui-${key}: var(--ui-color-${key}-${c.light});`)
    dark.push(`--ui-${key}: var(--ui-color-${key}-${c.dark});`)
  }
  const neutral = resolveShades(theme.neutral)
  for (const shade of SHADES) root.push(`--ui-color-neutral-${shade}: ${neutral[shade]};`)

  for (const key of Object.keys(theme.tokens.light) as TokenKey[]) {
    light.push(`${tokenVar(key)}: ${tokenExportValue(theme.tokens.light[key])};`)
    dark.push(`${tokenVar(key)}: ${tokenExportValue(theme.tokens.dark[key])};`)
  }

  theme.charts.forEach((_, i) => {
    light.push(`--ui-chart-${i + 1}: ${chartPreviewValue(theme, i, 'light')};`)
    dark.push(`--ui-chart-${i + 1}: ${chartPreviewValue(theme, i, 'dark')};`)
  })

  root.push(
    `--ui-radius: ${theme.radius}rem;`,
    `--ui-container: ${theme.container}rem;`,
    `--ui-header-height: ${theme.headerHeight}rem;`
  )
  if (theme.fonts.sans) root.push(`--font-sans: ${fontStack(theme.fonts.sans, 'sans')};`)
  if (theme.fonts.mono) root.push(`--font-mono: ${fontStack(theme.fonts.mono, 'mono')};`)

  let css = `:root, :host {\n  ${root.join('\n  ')}\n}\n:root, :host, .light {\n  ${light.join('\n  ')}\n}\n.dark {\n  ${dark.join('\n  ')}\n}\n`
  if (theme.fonts.heading) {
    // Same layer as the exported rule, so utility classes still win over it.
    css += `@layer base {\n  h1, h2, h3, h4, h5, h6 { font-family: ${fontStack(theme.fonts.heading, 'sans')}; }\n}\n`
  }
  return css
}

function chartPreviewValue(theme: ThemeConfig, index: number, mode: 'light' | 'dark') {
  const chart = theme.charts[index]!
  if (chartFollowsPrimary(chart, index)) return 'var(--ui-primary)'
  if ((SEMANTIC_COLORS as readonly string[]).includes(chart.color)) {
    return `var(--ui-color-${chart.color}-${chart[mode]})`
  }
  return resolveShades({ type: 'palette', name: chart.color })[chart[mode]]
}

/* ---------------------------------------------------------- app.config ui */

/** The `ui` object for app.config: colors, icons and component overrides. */
export function generateAppConfigUi(theme: ThemeConfig) {
  const ui: Record<string, unknown> = {
    colors: {
      ...Object.fromEntries(SEMANTIC_COLORS.map(k => [k, colorName(theme.colors[k].source)])),
      neutral: colorName(theme.neutral)
    }
  }
  if (theme.icons.set !== 'lucide' || Object.keys(theme.icons.overrides).length) {
    const icons = iconsFor(theme.icons.set, theme.icons.overrides)
    const defaults = iconsFor('lucide')
    ui.icons = theme.icons.set === 'lucide'
      ? Object.fromEntries(Object.entries(icons).filter(([k, v]) => v !== defaults[k]))
      : icons
  }
  for (const [name, override] of Object.entries(theme.components)) {
    const out = cleanOverride(name, override)
    if (out) ui[name] = out
  }
  return ui
}

/** Nuxt UI components whose theme has a single `base` class instead of slots. */
export const BASE_ONLY_COMPONENTS = new Set([
  'blogPosts', 'chatShimmer', 'container', 'dashboardGroup', 'dashboardResizeHandle', 'dashboardSidebarCollapse',
  'dashboardSidebarToggle', 'fieldGroup', 'form', 'kbd', 'link', 'main', 'pageBody', 'pageColumns', 'pageGrid',
  'pageList', 'pricingPlans', 'skeleton', 'toggle'
])

/**
 * Turn a builder override into the shape app.config expects, dropping empty
 * values. Base-only components take `base`, the others `slots`.
 */
export function cleanOverride(name: string, override: ComponentOverride) {
  const out: Record<string, unknown> = {}
  const slots = Object.fromEntries(Object.entries(override.slots ?? {}).filter(([, v]) => v?.trim()).map(([k, v]) => [k, v.trim()]))
  const variants = Object.fromEntries(Object.entries(override.defaultVariants ?? {}).filter(([, v]) => v))
  if (BASE_ONLY_COMPONENTS.has(name)) {
    if (slots.base) out.base = slots.base
  }
  else if (Object.keys(slots).length) {
    out.slots = slots
  }
  if (Object.keys(variants).length) out.defaultVariants = variants
  return Object.keys(out).length ? out : undefined
}

/* ------------------------------------------------------------ export files */

function toTs(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent)
  const inner = '  '.repeat(indent + 1)
  if (Array.isArray(value)) {
    return `[${value.map(v => toTs(v, indent)).join(', ')}]`
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
    if (!entries.length) return '{}'
    return `{\n${entries.map(([k, v]) => `${inner}${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: ${toTs(v, indent + 1)}`).join(',\n')}\n${pad}}`
  }
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`
  return String(value)
}

export function generateMainCss(theme: ThemeConfig) {
  return `@import "tailwindcss";\n@import "@nuxt/ui";\n\n${generateThemeCss(theme)}`
}

/**
 * The theme's own CSS (fonts, custom scales, variable overrides) without the
 * tailwindcss / @nuxt/ui imports, so it can live in a file main.css imports.
 */
export function generateThemeCss(theme: ThemeConfig) {
  const lines: string[] = []

  const themeBlock: string[] = []
  if (theme.fonts.sans) themeBlock.push(`--font-sans: ${fontStack(theme.fonts.sans, 'sans')};`)
  if (theme.fonts.mono) themeBlock.push(`--font-mono: ${fontStack(theme.fonts.mono, 'mono')};`)
  if (theme.fonts.heading) themeBlock.push(`--font-heading: ${fontStack(theme.fonts.heading, 'sans')};`)
  for (const source of customSources(theme)) {
    if (themeBlock.length) themeBlock.push('')
    themeBlock.push(`/* ${source.name}: generated from ${source.hex} */`)
    for (const shade of SHADES) themeBlock.push(`--color-${source.name}-${shade}: ${source.shades[shade]};`)
  }
  if (themeBlock.length) lines.push(`@theme static {\n  ${themeBlock.join('\n  ')}\n}`.replace(/\n {2}\n/g, '\n\n'), '')

  const root: string[] = []
  if (theme.radius !== DEFAULT.radius) root.push(`--ui-radius: ${theme.radius}rem;`)
  if (theme.container !== DEFAULT.container) root.push(`--ui-container: ${theme.container}rem;`)
  if (theme.headerHeight !== DEFAULT.headerHeight) root.push(`--ui-header-height: ${theme.headerHeight}rem;`)

  const light: string[] = []
  const dark: string[] = []
  // This CSS loads after Nuxt UI's, and `:root` and `.dark` have the same specificity, so a
  // variable set in `:root` also wins in dark mode. Whenever the light value is written, write
  // the dark one too, even when it equals Nuxt UI's default.
  const pair = (name: string, lightValue: string, darkValue: string, lightChanged: boolean, darkChanged: boolean) => {
    if (lightChanged) light.push(`${name}: ${lightValue};`)
    if (lightChanged || darkChanged) dark.push(`${name}: ${darkValue};`)
  }
  for (const key of SEMANTIC_COLORS) {
    const c = theme.colors[key]
    pair(`--ui-${key}`, `var(--ui-color-${key}-${c.light})`, `var(--ui-color-${key}-${c.dark})`, c.light !== 500, c.dark !== 400)
  }
  for (const key of Object.keys(DEFAULT_TOKENS.light) as TokenKey[]) {
    pair(tokenVar(key), tokenExportValue(theme.tokens.light[key]), tokenExportValue(theme.tokens.dark[key]),
      theme.tokens.light[key] !== DEFAULT_TOKENS.light[key], theme.tokens.dark[key] !== DEFAULT_TOKENS.dark[key])
  }
  theme.charts.forEach((_, i) => {
    if (chartIsDefault(theme, i)) return
    light.push(`--ui-chart-${i + 1}: ${chartExportValue(theme, i, 'light')};`)
    dark.push(`--ui-chart-${i + 1}: ${chartExportValue(theme, i, 'dark')};`)
  })

  if (root.length || light.length) lines.push(`:root {\n  ${[...root, ...light].join('\n  ')}\n}`, '')
  if (dark.length) lines.push(`.dark {\n  ${dark.join('\n  ')}\n}`, '')

  if (theme.fonts.heading) {
    lines.push('@layer base {\n  h1, h2, h3, h4, h5, h6 {\n    font-family: var(--font-heading);\n  }\n}', '')
  }
  return lines.join('\n').trimEnd() + '\n'
}

export function generateAppConfig(theme: ThemeConfig) {
  const ui = generateAppConfigUi(theme)
  const note = theme.icons.set !== 'lucide'
    ? `// Icons use the "${theme.icons.set}" set: pnpm add -D @iconify-json/${theme.icons.set}\n`
    : ''
  return `${note}export default defineAppConfig({\n  ui: ${toTs(ui, 1)}\n})\n`
}

export function generateNuxtConfig(theme: ThemeConfig) {
  const ui = {
    theme: {
      colors: [...SEMANTIC_COLORS],
      defaultVariants: { color: theme.defaults.color, size: theme.defaults.size }
    }
  }
  return `export default defineNuxtConfig({\n  modules: ['@nuxt/ui'],\n  css: ['~/assets/css/main.css'],\n  ui: ${toTs(ui, 1)}\n})\n`
}

export function generateThemeJson(theme: ThemeConfig) {
  return JSON.stringify(theme, null, 2) + '\n'
}

export interface ExportFile { name: string, path: string, lang: string, content: string }

export function generateExportFiles(theme: ThemeConfig): ExportFile[] {
  return [
    { name: 'main.css', path: 'app/assets/css/main.css', lang: 'css', content: generateMainCss(theme) },
    { name: 'app.config.ts', path: 'app/app.config.ts', lang: 'ts', content: generateAppConfig(theme) },
    { name: 'nuxt.config.ts', path: 'nuxt.config.ts', lang: 'ts', content: generateNuxtConfig(theme) },
    { name: `${theme.name}.json`, path: `themes/${theme.name}.json`, lang: 'json', content: generateThemeJson(theme) }
  ]
}
