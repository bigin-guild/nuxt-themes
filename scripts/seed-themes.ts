/**
 * Regenerates the curated themes in themes/ from compact specs.
 * Run: pnpm themes:seed   (existing files with other names are left alone)
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildTheme, contrastReport, type ThemeSpec } from '@nuxt-themes/core'

const dir = fileURLToPath(new URL('../themes/', import.meta.url))

const specs: ThemeSpec[] = [
  {
    name: 'nuxt-default',
    description: 'Nuxt UI out of the box: green on slate.'
  },
  {
    name: 'ocean',
    description: 'Calm blues, generous radius, Inter.',
    colors: { primary: 'sky', secondary: 'indigo', tertiary: 'teal' },
    neutral: 'slate',
    radius: 0.5,
    fonts: { sans: 'Inter', mono: 'JetBrains Mono' }
  },
  {
    name: 'sunset',
    description: 'Warm orange and rose on stone, with a serif display font.',
    colors: { primary: { color: 'orange', light: 600 }, secondary: 'rose', tertiary: 'amber' },
    neutral: 'stone',
    radius: 0.375,
    fonts: { sans: 'DM Sans', heading: 'Fraunces' },
    charts: ['primary', 'rose', { color: 'amber', light: 400, dark: 300 }, { color: 'red', light: 600, dark: 500 }, { color: 'pink', light: 400, dark: 300 }, 'yellow']
  },
  {
    name: 'forest',
    description: 'Emerald on olive neutrals, soft by default.',
    colors: { primary: { color: 'emerald', light: 600 }, secondary: 'lime', tertiary: 'teal' },
    neutral: 'olive',
    radius: 0.5,
    fonts: { sans: 'Figtree' },
    tokens: { light: { 'text-muted': 600 } },
    recipes: ['soft-defaults']
  },
  {
    name: 'brutal',
    description: 'Square corners, black and white, bold uppercase controls with hard shadows.',
    colors: { primary: { color: 'zinc', light: 900, dark: 100 }, secondary: 'yellow', tertiary: 'fuchsia' },
    neutral: 'zinc',
    radius: 0,
    fonts: { sans: 'Space Grotesk', mono: 'Space Mono' },
    tokens: { light: { 'border-default': 900, 'border-accented': 900 }, dark: { 'border-default': 100, 'border-accented': 100 } },
    recipes: ['uppercase', 'bold-buttons', 'hard-shadows']
  },
  {
    name: 'candy',
    description: 'Pink and violet pill controls with Poppins.',
    colors: { primary: 'pink', secondary: 'violet', tertiary: 'cyan' },
    neutral: 'mauve',
    radius: 0.75,
    fonts: { sans: 'Poppins' },
    recipes: ['pill', 'tactile']
  },
  {
    name: 'midnight',
    description: 'Indigo on a deep, nearly black slate in dark mode; Inter.',
    colors: { primary: 'indigo', secondary: 'sky', tertiary: 'fuchsia' },
    neutral: 'slate',
    radius: 0.5,
    fonts: { sans: 'Inter', mono: 'JetBrains Mono' },
    tokens: { dark: { 'bg-default': 950, 'bg-muted': 900, 'bg-elevated': 900, 'bg-accented': 800, 'border-default': 800, 'border-muted': 800 } },
    recipes: ['glass', 'round-overlays']
  },
  {
    name: 'arctic',
    description: 'Muted polar blues and frost, from hand-picked hex colors.',
    colors: {
      primary: { color: '#5e81ac', name: 'frost' },
      secondary: { color: '#88c0d0', name: 'glacier' },
      tertiary: { color: '#b48ead', name: 'aurora' },
      info: { color: '#81a1c1', name: 'fjord' },
      success: { color: '#a3be8c', name: 'tundra' },
      warning: { color: '#ebcb8b', name: 'sunlight' },
      error: { color: '#bf616a', name: 'berry' }
    },
    neutral: { color: '#4c566a', name: 'polar' },
    tokens: { light: { 'text-muted': 600, 'text-toned': 700 } },
    radius: 0.375,
    fonts: { sans: 'Manrope', mono: 'IBM Plex Mono' }
  },
  {
    name: 'mono',
    description: 'Black-and-white minimalism for dense admin UIs: Google Sans Flex + Code, Fluent icons, flat surfaces, emerald-first charts.',
    colors: {
      primary: { color: 'neutral', light: 900, dark: 100 },
      secondary: 'zinc',
      tertiary: 'stone',
      // one shade deeper in light mode so status text holds up on white
      info: { color: 'blue', light: 600 },
      success: { color: 'green', light: 700 },
      warning: { color: 'yellow', light: 700 },
      error: { color: 'red', light: 600 }
    },
    neutral: 'neutral',
    radius: 0.5,
    fonts: { sans: 'Google Sans Flex', mono: 'Google Sans Code' },
    icons: { set: 'fluent' },
    // text one step darker (light) / brighter (dark) than Nuxt UI's defaults
    tokens: {
      light: { 'text-dimmed': 500, 'text-muted': 600, 'text-toned': 700, 'text-default': 800 },
      dark: { 'text-dimmed': 400, 'text-muted': 300, 'text-toned': 200, 'text-default': 100 }
    },
    charts: [
      { color: 'emerald', light: 600, dark: 400 },
      { color: 'blue', light: 600, dark: 400 },
      { color: 'violet', light: 600, dark: 400 },
      { color: 'amber', light: 700, dark: 400 },
      { color: 'rose', light: 600, dark: 400 },
      { color: 'cyan', light: 700, dark: 400 }
    ],
    recipes: ['flat', 'inverted-tooltips'],
    components: {
      badge: { defaultVariants: { size: 'sm' } },
      kbd: { slots: { base: 'font-mono' } },
      table: { slots: { th: 'whitespace-nowrap', tr: 'data-[selectable=true]:cursor-pointer' } },
      card: { defaultVariants: { variant: 'outline' } },
      navigationMenu: { slots: { link: 'data-active:before:bg-accented' } },
      chart: { slots: { tooltip: 'bg-default text-default ring ring-default' } }
    }
  },
  {
    name: 'sakura',
    description: 'Soft cherry-blossom pinks on mauve, rounded and gentle.',
    colors: {
      primary: { color: '#e05780', name: 'sakura' },
      secondary: 'rose',
      tertiary: 'violet'
    },
    neutral: 'mauve',
    radius: 0.625,
    fonts: { sans: 'Nunito', heading: 'Lora' },
    recipes: ['round-overlays', 'soft-defaults', 'square-avatars']
  },
  {
    name: 'terminal',
    description: 'Hacker green on zinc, monospace everything, square corners.',
    colors: { primary: { color: 'lime', light: 600 }, secondary: 'emerald', tertiary: 'cyan' },
    neutral: 'zinc',
    radius: 0,
    fonts: { sans: 'JetBrains Mono', mono: 'JetBrains Mono' },
    tokens: { dark: { 'bg-default': 950, 'bg-muted': 900, 'bg-elevated': 900 } },
    recipes: ['square', 'mono-accents', 'flat', 'dense-tables']
  },
  {
    name: 'editorial',
    description: 'Magazine feel: rust accent, Playfair headings, underline tabs.',
    colors: {
      primary: { color: '#b4441c', name: 'rust' },
      secondary: 'stone',
      tertiary: 'amber'
    },
    neutral: 'stone',
    radius: 0.125,
    fonts: { sans: 'Source Sans 3', heading: 'Playfair Display' },
    recipes: ['display-titles', 'underline-tabs', 'flat']
  },
  {
    name: 'corporate',
    description: 'Dependable blue and gray for internal tools: compact, striped tables.',
    colors: { primary: { color: 'blue', light: 600 }, secondary: 'slate', tertiary: 'cyan' },
    neutral: 'gray',
    radius: 0.25,
    fonts: { sans: 'IBM Plex Sans', mono: 'IBM Plex Mono' },
    recipes: ['compact', 'subtle-inputs', 'striped-tables', 'dense-tables']
  },
  {
    name: 'playful',
    description: 'Violet and amber, bouncy pill buttons, Bricolage display font.',
    colors: { primary: 'violet', secondary: 'amber', tertiary: 'pink' },
    neutral: 'mauve',
    radius: 0.75,
    fonts: { sans: 'Outfit', heading: 'Bricolage Grotesque' },
    recipes: ['pill', 'tactile', 'bold-buttons', 'round-overlays']
  },
  {
    name: 'luxury',
    description: 'Antique gold on taupe, serif headings, uppercase square controls.',
    colors: {
      primary: { color: '#b08a3e', name: 'gold', light: 600 },
      secondary: 'stone',
      tertiary: { color: '#6b2d3c', name: 'bordeaux' }
    },
    neutral: 'taupe',
    radius: 0,
    fonts: { sans: 'Work Sans', heading: 'Instrument Serif' },
    recipes: ['uppercase', 'square', 'outline-defaults']
  },
  {
    name: 'aurora',
    description: 'Teal and violet glass surfaces on cool mist.',
    colors: { primary: 'teal', secondary: 'violet', tertiary: 'sky' },
    neutral: 'mist',
    radius: 0.625,
    fonts: { sans: 'Manrope' },
    recipes: ['glass', 'round-overlays', 'elevated-cards']
  },
  {
    name: 'clay',
    description: 'Earthy terracotta and sage on warm stone.',
    colors: {
      primary: { color: '#c2643f', name: 'terracotta' },
      secondary: { color: '#7d8f69', name: 'sage' },
      tertiary: 'amber'
    },
    neutral: 'stone',
    radius: 0.5,
    fonts: { sans: 'DM Sans', heading: 'Fraunces' },
    recipes: ['soft-defaults', 'subtle-cards']
  },
  {
    name: 'mint',
    description: 'Fresh mint and sky on gray, airy spacing.',
    colors: { primary: { color: '#14b8a6', name: 'mint', light: 600 }, secondary: 'sky', tertiary: 'lime' },
    neutral: 'gray',
    radius: 0.5,
    fonts: { sans: 'Plus Jakarta Sans' },
    recipes: ['spacious', 'soft-defaults']
  },
  {
    name: 'high-contrast',
    description: 'Accessibility first: darker text, deep primary, strong focus rings.',
    colors: { primary: { color: 'blue', light: 700, dark: 300 }, secondary: { color: 'violet', light: 700, dark: 300 }, tertiary: { color: 'teal', light: 700, dark: 300 }, warning: { color: 'amber', light: 600, dark: 300 }, success: { color: 'green', light: 700, dark: 300 }, error: { color: 'red', light: 700, dark: 300 }, info: { color: 'sky', light: 700, dark: 300 } },
    neutral: 'zinc',
    radius: 0.25,
    fonts: { sans: 'Atkinson Hyperlegible' },
    tokens: {
      light: { 'text-dimmed': 600, 'text-muted': 600, 'text-toned': 700, 'text-default': 800, 'border-default': 300, 'border-accented': 500 },
      dark: { 'text-dimmed': 400, 'text-muted': 300, 'text-toned': 200, 'text-default': 100, 'border-default': 700, 'border-accented': 500 }
    },
    recipes: ['focus-rings', 'bold-buttons']
  },
  {
    name: 'retro',
    description: 'Seventies orange and navy with hard shadows and Space Grotesk.',
    colors: {
      primary: { color: '#f26b38', name: 'tangerine', light: 600 },
      secondary: { color: '#1d4e89', name: 'navy' },
      tertiary: { color: '#f2b134', name: 'mustard' }
    },
    neutral: 'stone',
    radius: 0.25,
    fonts: { sans: 'Space Grotesk', mono: 'Space Mono' },
    recipes: ['hard-shadows', 'bold-buttons']
  },
  {
    name: 'ops',
    description: 'Dense monitoring dashboards: cyan on zinc, compact, mono table headers.',
    colors: { primary: { color: 'cyan', light: 600 }, secondary: 'violet', tertiary: 'lime' },
    neutral: 'zinc',
    radius: 0.25,
    fonts: { sans: 'Geist', mono: 'Geist Mono' },
    charts: ['primary', 'violet', 'lime', 'amber', 'rose', 'sky'],
    recipes: ['compact', 'dense-tables', 'mono-accents', 'striped-tables']
  },
  {
    name: 'lavender',
    description: 'Quiet purple on mauve with subtle cards and Figtree.',
    colors: { primary: 'purple', secondary: 'pink', tertiary: 'indigo' },
    neutral: 'mauve',
    radius: 0.5,
    fonts: { sans: 'Figtree' },
    recipes: ['subtle-cards', 'subtle-inputs', 'underline-tabs']
  }
]

let warnings = 0
for (const spec of specs) {
  const theme = buildTheme(spec)
  const issues = contrastReport(theme).issues
  for (const i of issues) {
    warnings++
    console.warn(`  ! ${theme.name} [${i.mode}] ${i.subject}: ${i.ratio}`)
  }
  writeFileSync(`${dir}${theme.name}.json`, JSON.stringify(theme, null, 2) + '\n')
  console.log(`✔ themes/${theme.name}.json${issues.length ? ` (${issues.length} contrast warning(s))` : ''}`)
}
console.log(`\n${specs.length} themes, ${warnings} contrast warning(s).`)
