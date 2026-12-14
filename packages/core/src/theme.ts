import twColors from 'tailwindcss/colors'

export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export type Shade = typeof SHADES[number]

export const SEMANTIC_COLORS = ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error'] as const
export type SemanticColor = typeof SEMANTIC_COLORS[number]

export const PALETTE_NAMES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky',
  'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'
] as const
export const NEUTRAL_NAMES = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'mauve', 'olive', 'mist', 'taupe'] as const

export type ShadeMap = Record<Shade, string>

/** A color scale: either a Tailwind palette, or a custom scale generated from a hex color. */
export type ColorSource
  = | { type: 'palette', name: string }
    | { type: 'custom', name: string, hex: string, shades: ShadeMap, /** Shade the hex was pinned to when generating. */ anchor?: Shade }

export interface SemanticColorConfig {
  source: ColorSource
  /** Shade used for `--ui-<color>` in light mode (Nuxt UI default: 500). */
  light: Shade
  /** Shade used for `--ui-<color>` in dark mode (Nuxt UI default: 400). */
  dark: Shade
}

/** A neutral token value: a neutral shade, or pure white / black. */
export type TokenValue = Shade | 'white' | 'black'

export const TOKEN_GROUPS = {
  text: ['dimmed', 'muted', 'toned', 'default', 'highlighted', 'inverted'],
  bg: ['default', 'muted', 'elevated', 'accented', 'inverted'],
  border: ['default', 'muted', 'accented', 'inverted']
} as const

export type TokenKey = `text-${typeof TOKEN_GROUPS.text[number]}` | `bg-${typeof TOKEN_GROUPS.bg[number]}` | `border-${typeof TOKEN_GROUPS.border[number]}`
export type TokenSet = Record<TokenKey, TokenValue>

export interface ChartColor {
  /** A semantic color name or a Tailwind palette name. */
  color: string
  light: Shade
  dark: Shade
}

export const ICON_SETS = ['lucide', 'heroicons', 'tabler', 'ph', 'fluent'] as const
export type IconSet = typeof ICON_SETS[number]

export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export type Size = typeof SIZES[number]

export interface ComponentOverride {
  defaultVariants?: Record<string, string>
  /** Extra classes merged (tailwind-merge) on top of each slot's default classes. */
  slots?: Record<string, string>
}

export interface ThemeConfig {
  version: 1
  name: string
  description?: string
  colors: Record<SemanticColor, SemanticColorConfig>
  neutral: ColorSource
  tokens: { light: TokenSet, dark: TokenSet }
  radius: number
  container: number
  headerHeight: number
  fonts: { sans: string, mono: string, heading: string }
  icons: { set: IconSet, overrides: Record<string, string> }
  defaults: { color: SemanticColor | 'neutral', size: Size }
  charts: ChartColor[]
  components: Record<string, ComponentOverride>
}

/* ------------------------------------------------------------------ defaults */

export const DEFAULT_TOKENS: { light: TokenSet, dark: TokenSet } = {
  light: {
    'text-dimmed': 400,
    'text-muted': 500,
    'text-toned': 600,
    'text-default': 700,
    'text-highlighted': 900,
    'text-inverted': 'white',
    'bg-default': 'white',
    'bg-muted': 50,
    'bg-elevated': 100,
    'bg-accented': 200,
    'bg-inverted': 900,
    'border-default': 200,
    'border-muted': 200,
    'border-accented': 300,
    'border-inverted': 900
  },
  dark: {
    'text-dimmed': 500,
    'text-muted': 400,
    'text-toned': 300,
    'text-default': 200,
    'text-highlighted': 'white',
    'text-inverted': 900,
    'bg-default': 900,
    'bg-muted': 800,
    'bg-elevated': 800,
    'bg-accented': 700,
    'bg-inverted': 'white',
    'border-default': 800,
    'border-muted': 700,
    'border-accented': 700,
    'border-inverted': 'white'
  }
}

const palette = (name: string): ColorSource => ({ type: 'palette', name })
const semantic = (name: string, light: Shade = 500, dark: Shade = 400): SemanticColorConfig => ({ source: palette(name), light, dark })

export function createDefaultTheme(): ThemeConfig {
  return {
    version: 1,
    name: 'untitled',
    colors: {
      primary: semantic('green'),
      secondary: semantic('blue'),
      tertiary: semantic('violet'),
      info: semantic('blue'),
      success: semantic('green'),
      warning: semantic('yellow'),
      error: semantic('red')
    },
    neutral: palette('slate'),
    tokens: structuredClone(DEFAULT_TOKENS),
    radius: 0.25,
    container: 80,
    headerHeight: 4,
    fonts: { sans: 'Public Sans', mono: '', heading: '' },
    icons: { set: 'lucide', overrides: {} },
    defaults: { color: 'primary', size: 'md' },
    charts: [
      { color: 'primary', light: 500, dark: 400 },
      { color: 'blue', light: 500, dark: 400 },
      { color: 'violet', light: 500, dark: 400 },
      { color: 'amber', light: 500, dark: 400 },
      { color: 'rose', light: 500, dark: 400 },
      { color: 'cyan', light: 500, dark: 400 }
    ],
    components: {}
  }
}

/** Fill in anything missing from an imported / older theme file. */
export function normalizeTheme(input: Partial<ThemeConfig>): ThemeConfig {
  const base = createDefaultTheme()
  return {
    ...base,
    ...input,
    version: 1,
    name: slugify(input.name ?? base.name),
    colors: { ...base.colors, ...input.colors },
    tokens: {
      light: { ...base.tokens.light, ...input.tokens?.light },
      dark: { ...base.tokens.dark, ...input.tokens?.dark }
    },
    fonts: { ...base.fonts, ...input.fonts },
    icons: { ...base.icons, ...input.icons, overrides: { ...input.icons?.overrides } },
    defaults: { ...base.defaults, ...input.defaults },
    charts: input.charts?.length === 6 ? input.charts : base.charts,
    components: { ...input.components }
  }
}

/* -------------------------------------------------------------- resolution */

export function paletteShades(name: string): ShadeMap | undefined {
  const p = (twColors as unknown as Record<string, ShadeMap | string>)[name]
  return typeof p === 'object' ? p : undefined
}

export function resolveShades(source: ColorSource): ShadeMap {
  if (source.type === 'custom') return source.shades
  return paletteShades(source.name) ?? paletteShades('neutral')!
}

export function resolveToken(value: TokenValue, neutral: ShadeMap): string {
  if (value === 'white') return '#fff'
  if (value === 'black') return '#000'
  return neutral[value]
}

/** Resolve a chart color to a concrete CSS color for a given mode. */
/**
 * Chart 1 left at its default follows `--ui-primary` (Nuxt UI's own default),
 * so it tracks the primary color's light/dark shade instead of a fixed 500/400.
 */
export function chartFollowsPrimary(chart: ChartColor, index: number) {
  return index === 0 && chart.color === 'primary' && chart.light === 500 && chart.dark === 400
}

export function resolveChartColor(theme: ThemeConfig, chart: ChartColor, mode: 'light' | 'dark', index = -1): string {
  if (chartFollowsPrimary(chart, index)) {
    return resolveShades(theme.colors.primary.source)[theme.colors.primary[mode]]
  }
  const shade = chart[mode]
  if ((SEMANTIC_COLORS as readonly string[]).includes(chart.color)) {
    return resolveShades(theme.colors[chart.color as SemanticColor].source)[shade]
  }
  return paletteShades(chart.color)?.[shade] ?? '#888'
}

export function sourceLabel(source: ColorSource) {
  return source.type === 'palette' ? source.name : `${source.name} (${source.hex})`
}

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'untitled'
}
