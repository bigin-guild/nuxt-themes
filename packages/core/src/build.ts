import { customNameConflicts } from './generate'
import { contrast, contrastGrade, generateShades, isValidColor, nearestShade, toHex } from './palette'
import { RECIPES, applyRecipe } from './recipes'
import {
  createDefaultTheme, ICON_SETS, NEUTRAL_NAMES, normalizeTheme, PALETTE_NAMES, paletteShades, resolveShades,
  resolveToken, SEMANTIC_COLORS, SHADES, SIZES, slugify,
  type ChartColor, type ColorSource, type ComponentOverride, type IconSet, type SemanticColor, type Shade,
  type Size, type ThemeConfig, type TokenSet
} from './theme'

/** A color as written in a spec: a Tailwind palette name, or any CSS color (hex, rgb, oklch…). */
export type ColorInput = string | {
  color: string
  /** Shade used for `--ui-{color}` in light mode. */
  light?: Shade
  /** Shade used for `--ui-{color}` in dark mode. */
  dark?: Shade
  /** Name of the generated scale (`--color-{name}-*`) for custom colors. */
  name?: string
  /** Shade the custom color is pinned to; defaults to the nearest by lightness. */
  anchor?: Shade
}

/** Compact, forgiving description of a theme; `buildTheme` turns it into a full ThemeConfig. */
export interface ThemeSpec {
  name: string
  description?: string
  /** Start from this theme instead of Nuxt UI's defaults. */
  base?: Partial<ThemeConfig>
  colors?: Partial<Record<SemanticColor, ColorInput>>
  neutral?: string | { color: string, name?: string }
  radius?: number
  container?: number
  headerHeight?: number
  fonts?: Partial<ThemeConfig['fonts']>
  icons?: { set?: IconSet, overrides?: Record<string, string> }
  defaults?: Partial<ThemeConfig['defaults']>
  tokens?: { light?: Partial<TokenSet>, dark?: Partial<TokenSet> }
  /** Up to 6 chart colors: semantic or palette names, or full ChartColor objects. */
  charts?: (string | ChartColor)[]
  /** Recipe ids from RECIPES, applied in order. */
  recipes?: string[]
  components?: Record<string, ComponentOverride>
}

const RESERVED = new Set<string>([...SEMANTIC_COLORS, ...PALETTE_NAMES, ...NEUTRAL_NAMES, 'old-neutral', 'white', 'black'])

function toSource(input: string, fallbackName: string, name?: string, anchor?: Shade): ColorSource {
  const value = input.trim()
  if (paletteShades(value.toLowerCase())) return { type: 'palette', name: value.toLowerCase() }
  if (!isValidColor(value)) {
    throw new Error(`"${input}" is neither a Tailwind palette (${[...PALETTE_NAMES, ...NEUTRAL_NAMES].join(', ')}) nor a CSS color`)
  }
  const scaleName = slugify(name ?? fallbackName)
  if (RESERVED.has(scaleName)) throw new Error(`Custom color name "${scaleName}" is reserved; pick another name`)
  const hex = toHex(value)
  const pinned = anchor ?? nearestShade(hex)
  return { type: 'custom', name: scaleName, hex, anchor: pinned, shades: generateShades(hex, pinned) }
}

export function buildTheme(spec: ThemeSpec): ThemeConfig {
  const theme = spec.base ? normalizeTheme(structuredClone(spec.base)) : createDefaultTheme()
  theme.name = slugify(spec.name)
  if (spec.description !== undefined) theme.description = spec.description

  for (const [key, input] of Object.entries(spec.colors ?? {}) as [SemanticColor, ColorInput][]) {
    if (!(SEMANTIC_COLORS as readonly string[]).includes(key)) throw new Error(`Unknown semantic color "${key}"; use ${SEMANTIC_COLORS.join(', ')}`)
    const o = typeof input === 'string' ? { color: input } : input
    const target = theme.colors[key]
    target.source = toSource(o.color, `${theme.name}-${key}`, o.name, o.anchor)
    if (o.light) target.light = o.light
    if (o.dark) target.dark = o.dark
  }

  if (spec.neutral) {
    const o = typeof spec.neutral === 'string' ? { color: spec.neutral } : spec.neutral
    theme.neutral = toSource(o.color, `${theme.name}-neutral`, o.name)
  }

  if (spec.radius !== undefined) theme.radius = spec.radius
  if (spec.container !== undefined) theme.container = spec.container
  if (spec.headerHeight !== undefined) theme.headerHeight = spec.headerHeight
  if (spec.fonts) theme.fonts = { ...theme.fonts, ...spec.fonts }
  if (spec.icons?.set) {
    if (!ICON_SETS.includes(spec.icons.set)) throw new Error(`Unknown icon set "${spec.icons.set}"; use ${ICON_SETS.join(', ')}`)
    theme.icons.set = spec.icons.set
  }
  if (spec.icons?.overrides) theme.icons.overrides = { ...theme.icons.overrides, ...spec.icons.overrides }
  if (spec.defaults?.color) theme.defaults.color = spec.defaults.color
  if (spec.defaults?.size) {
    if (!SIZES.includes(spec.defaults.size as Size)) throw new Error(`Unknown size "${spec.defaults.size}"`)
    theme.defaults.size = spec.defaults.size
  }
  if (spec.tokens?.light) Object.assign(theme.tokens.light, spec.tokens.light)
  if (spec.tokens?.dark) Object.assign(theme.tokens.dark, spec.tokens.dark)

  if (spec.charts) {
    spec.charts.slice(0, 6).forEach((c, i) => {
      const chart = typeof c === 'string' ? { color: c, light: 500 as Shade, dark: 400 as Shade } : c
      if (!(SEMANTIC_COLORS as readonly string[]).includes(chart.color) && !paletteShades(chart.color)) {
        throw new Error(`Chart color "${chart.color}" must be a semantic color (${SEMANTIC_COLORS.join(', ')}) or a Tailwind palette name`)
      }
      theme.charts[i] = chart
    })
  }

  for (const id of spec.recipes ?? []) {
    const recipe = RECIPES.find(r => r.id === id)
    if (!recipe) throw new Error(`Unknown recipe "${id}"; use ${RECIPES.map(r => r.id).join(', ')}`)
    applyRecipe(theme.components, recipe)
  }
  for (const [name, override] of Object.entries(spec.components ?? {})) {
    applyRecipe(theme.components, { id: 'custom', label: '', category: 'shape', description: '', components: { [name]: override } })
  }

  const conflicts = customNameConflicts(theme)
  if (conflicts.length) {
    throw new Error(`Custom color name(s) ${conflicts.join(', ')} are used for different colors; give each custom color its own name`)
  }
  const errors = validateTheme(theme)
  if (errors.length) throw new Error(errors.join('\n'))
  return theme
}

const COLOR_NAME_RE = /^[a-z][a-z0-9-]*$/
const FONT_RE = /^[\w .-]*$/

/**
 * Problems that would produce broken or unsafe output files. Run on any theme
 * that did not come from buildTheme (imported JSON, MCP arguments).
 */
export function validateTheme(theme: ThemeConfig): string[] {
  const errors: string[] = []
  const sources = [...SEMANTIC_COLORS.map(k => [k, theme.colors[k].source] as const), ['neutral', theme.neutral] as const]
  for (const [key, source] of sources) {
    if (source.type === 'palette') {
      if (!paletteShades(source.name)) errors.push(`${key}: unknown palette "${source.name}"`)
      continue
    }
    if (!COLOR_NAME_RE.test(source.name) || RESERVED.has(source.name)) errors.push(`${key}: invalid custom color name "${source.name}"`)
    if (!isValidColor(source.hex)) errors.push(`${key}: invalid hex "${source.hex}"`)
    for (const shade of SHADES) {
      const v = source.shades?.[shade]
      if (typeof v !== 'string' || !isValidColor(v) || /[;{}]/.test(v)) errors.push(`${key}: invalid shade ${shade} "${v}"`)
    }
  }
  for (const [slot, font] of Object.entries(theme.fonts)) {
    if (typeof font !== 'string' || !FONT_RE.test(font)) errors.push(`fonts.${slot}: "${font}" is not a valid font family name`)
  }
  for (const [i, chart] of theme.charts.entries()) {
    if (!(SEMANTIC_COLORS as readonly string[]).includes(chart.color) && !paletteShades(chart.color)) errors.push(`charts[${i}]: unknown color "${chart.color}"`)
  }
  for (const n of ['radius', 'container', 'headerHeight'] as const) {
    if (typeof theme[n] !== 'number' || !Number.isFinite(theme[n])) errors.push(`${n} must be a number`)
  }
  return errors
}

/* --------------------------------------------------------------- contrast */

export interface ContrastIssue {
  /** `error`: worse than Nuxt UI's own defaults; `aa`: fine by Nuxt UI's standard but below WCAG AA. */
  level: 'error' | 'aa'
  mode: 'light' | 'dark'
  subject: string
  ratio: number
  grade: ReturnType<typeof contrastGrade>
  fix: string
}

export interface ContrastReport {
  /** Per semantic color and mode: solid-button label on the color, and the color on the page background. */
  colors: { color: SemanticColor, mode: 'light' | 'dark', shade: Shade, label: number, onBg: number }[]
  /** Text tokens on the page background. */
  text: { token: string, mode: 'light' | 'dark', ratio: number }[]
  /** Problems worse than Nuxt UI's defaults: these should be fixed. */
  issues: ContrastIssue[]
  /** Pairs below WCAG AA (4.5, or 3 for solid labels and dimmed text) that Nuxt UI's defaults also accept. */
  wcagWarnings: ContrastIssue[]
}

/**
 * Minimum ratios Nuxt UI's own default theme meets (green-500 / yellow-500 on
 * white are ~2.2 / ~1.9; text-dimmed is decorative). Below these, a theme is
 * worse than the stock look.
 */
const BASELINE = { label: 1.8, onBg: 1.8, dimmed: 2.2, text: 4.5 }
const AA = { label: 3, onBg: 3, dimmed: 3, text: 4.5 }

const round = (n: number) => Math.round(n * 100) / 100

export function contrastReport(theme: ThemeConfig): ContrastReport {
  const neutral = resolveShades(theme.neutral)
  const report: ContrastReport = { colors: [], text: [], issues: [], wcagWarnings: [] }
  const push = (issue: Omit<ContrastIssue, 'level' | 'grade'>, min: { base: number, aa: number }) => {
    if (issue.ratio >= min.aa) return
    const level = issue.ratio < min.base ? 'error' : 'aa'
    ;(level === 'error' ? report.issues : report.wcagWarnings).push({ ...issue, level, grade: contrastGrade(issue.ratio) })
  }

  for (const mode of ['light', 'dark'] as const) {
    const tokens = theme.tokens[mode]
    const bg = resolveToken(tokens['bg-default'], neutral)
    const label = resolveToken(tokens['text-inverted'], neutral)

    for (const key of SEMANTIC_COLORS) {
      const c = theme.colors[key]
      const color = resolveShades(c.source)[c[mode]]
      const entry = { color: key, mode, shade: c[mode], label: round(contrast(label, color)), onBg: round(contrast(color, bg)) }
      report.colors.push(entry)
      const better = mode === 'light' ? SHADES.filter(s => s > c.light) : SHADES.filter(s => s < c.dark)
      push({
        mode, subject: `text-inverted on ${key}`, ratio: entry.label,
        fix: `Solid ${key} buttons are hard to read in ${mode} mode. Try colors.${key}.${mode} = ${better[0] ?? c[mode]}, or change tokens.${mode}['text-inverted'].`
      }, { base: BASELINE.label, aa: AA.label })
      push({
        mode, subject: `${key} on bg`, ratio: entry.onBg,
        fix: `${key} text, links and outlines are faint in ${mode} mode. Try colors.${key}.${mode} = ${better[0] ?? c[mode]}.`
      }, { base: BASELINE.onBg, aa: AA.onBg })
    }

    for (const token of ['text-dimmed', 'text-muted', 'text-toned', 'text-default', 'text-highlighted'] as const) {
      const ratio = round(contrast(resolveToken(tokens[token], neutral), bg))
      report.text.push({ token, mode, ratio })
      const dimmed = token === 'text-dimmed'
      push({
        mode, subject: `${token} on bg`, ratio,
        fix: `Map tokens.${mode}['${token}'] to a ${mode === 'light' ? 'darker' : 'lighter'} neutral shade.`
      }, { base: dimmed ? BASELINE.dimmed : BASELINE.text, aa: dimmed ? AA.dimmed : AA.text })
    }
  }
  return report
}
