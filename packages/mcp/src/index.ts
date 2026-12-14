#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  buildTheme, contrastReport, customNameConflicts, validateTheme, DISPLAY_FONTS, encodeTheme, generateExportFiles, generateShades, ICON_KEYS, ICON_SETS,
  isValidColor, MONO_FONTS, nearestShade, NEUTRAL_NAMES, normalizeTheme, PALETTE_NAMES, paletteShades, RECIPE_CATEGORIES,
  RECIPES, SANS_FONTS, SEMANTIC_COLORS, SHADES, SIZES, TOKEN_GROUPS, toHex,
  type Shade, type ThemeConfig, type ThemeSpec
} from '@nuxt-themes/core'
import { libraryDir, listLibrary, readLibraryTheme, saveLibraryTheme } from './library'
import { applyTheme } from './project'

const BUILDER_URL = (process.env.NUXT_THEMES_BUILDER_URL ?? 'http://localhost:3456').replace(/\/$/, '')

const server = new McpServer(
  { name: 'nuxt-themes', version: '0.1.0' },
  {
    instructions: [
      'Design, check and apply themes for Nuxt UI v4 projects.',
      'Typical flow: list_options (and list_themes for inspiration) → create_theme with a spec → fix any contrast `issues` it reports → apply_theme to the user\'s project → do the nextSteps it returns (merging nuxt.config / app.config by hand when asked).',
      'Colors accept Tailwind palette names (e.g. "indigo") or any CSS color (e.g. "#e11d74"); custom colors get a generated 50–950 OKLCH scale.',
      'Every result includes a builder_url the user can open to tweak the theme visually (needs the nuxt-themes builder running).'
    ].join('\n')
  }
)

/* ----------------------------------------------------------------- schemas */

const shade = z.union(SHADES.map(s => z.literal(s)) as unknown as [z.ZodLiteral<Shade>, z.ZodLiteral<Shade>, ...z.ZodLiteral<Shade>[]])
  .describe(`One of ${SHADES.join(', ')}`)

const colorInput = z.union([
  z.string().describe('Tailwind palette name (e.g. "indigo") or any CSS color (e.g. "#e11d74", "oklch(60% 0.2 20)")'),
  z.object({
    color: z.string().describe('Palette name or CSS color'),
    light: shade.optional().describe('Shade used as --ui-{color} in light mode (default 500)'),
    dark: shade.optional().describe('Shade used as --ui-{color} in dark mode (default 400)'),
    name: z.string().optional().describe('Name for a custom color scale (--color-{name}-*), e.g. "brand"'),
    anchor: shade.optional().describe('Shade the custom color is pinned to (default: nearest by lightness)')
  })
])

const tokenValue = z.union([shade, z.literal('white'), z.literal('black')])
const tokenKeys = Object.entries(TOKEN_GROUPS).flatMap(([g, names]) => names.map(n => `${g}-${n}`))
const tokenSet = z.record(z.string(), tokenValue).describe(`Keys: ${tokenKeys.join(', ')}. Values: a neutral shade, "white" or "black".`)

const componentOverride = z.object({
  defaultVariants: z.record(z.string(), z.string()).optional().describe('e.g. { "variant": "soft", "size": "sm" }'),
  slots: z.record(z.string(), z.string()).optional().describe('Extra Tailwind classes per slot, merged with tailwind-merge, e.g. { "base": "rounded-full" }')
})

const specSchema = {
  name: z.string().describe('Theme name (slugified), e.g. "acme-brand"'),
  description: z.string().optional(),
  base_theme: z.string().optional().describe('Start from a library theme (see list_themes) instead of Nuxt UI defaults'),
  colors: z.object(Object.fromEntries(SEMANTIC_COLORS.map(k => [k, colorInput.optional()])) as Record<typeof SEMANTIC_COLORS[number], z.ZodOptional<typeof colorInput>>)
    .optional().describe(`Semantic colors: ${SEMANTIC_COLORS.join(', ')}`),
  neutral: z.string().optional().describe(`Neutral scale: ${NEUTRAL_NAMES.join(', ')}, or a (tinted gray) CSS color`),
  radius: z.number().min(0).max(3).optional().describe('--ui-radius in rem (Nuxt UI default 0.25)'),
  container: z.number().optional().describe('--ui-container in rem (default 80)'),
  header_height: z.number().optional().describe('--ui-header-height in rem (default 4)'),
  fonts: z.object({
    sans: z.string().optional().describe('Body font (Google Font name)'),
    heading: z.string().optional().describe('h1–h6 font; empty = body font'),
    mono: z.string().optional()
  }).optional(),
  icons: z.object({
    set: z.enum(ICON_SETS).optional(),
    overrides: z.record(z.string(), z.string()).optional().describe(`Per-icon Iconify names, keys: ${ICON_KEYS.join(', ')}`)
  }).optional(),
  defaults: z.object({
    color: z.enum([...SEMANTIC_COLORS, 'neutral']).optional(),
    size: z.enum(SIZES).optional()
  }).optional().describe('Global default color/size for every component (nuxt.config ui.theme.defaultVariants)'),
  tokens: z.object({ light: tokenSet.optional(), dark: tokenSet.optional() }).optional(),
  charts: z.array(z.string()).max(6).optional().describe('Up to 6 chart colors: semantic or palette names'),
  recipes: z.array(z.string()).optional().describe('Recipe ids (see list_options), applied in order'),
  components: z.record(z.string(), componentOverride).optional().describe('Per-component overrides, keyed by camelCase name (button, card, selectMenu…)')
}

const themeRef = z.union([
  z.string().describe('Library theme name'),
  z.record(z.string(), z.unknown()).describe('A full theme object as returned by create_theme')
]).describe('A library theme name, or a theme object from create_theme')

/* ----------------------------------------------------------------- helpers */

const json = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] })

function fail(error: unknown) {
  return { isError: true, content: [{ type: 'text' as const, text: error instanceof Error ? error.message : String(error) }] }
}

/** A library theme by name, or a theme object checked before it can reach any file. */
async function resolveTheme(ref: string | Record<string, unknown>): Promise<ThemeConfig> {
  const theme = typeof ref === 'string' ? await readLibraryTheme(ref) : normalizeTheme(ref as Partial<ThemeConfig>)
  return checked(theme)
}

function checked(theme: ThemeConfig) {
  const errors = [...validateTheme(theme), ...customNameConflicts(theme).map(n => `custom color name "${n}" is used for different colors`)]
  if (errors.length) throw new Error(`Invalid theme:\n- ${errors.join('\n- ')}`)
  return theme
}

async function builderUrl(theme: ThemeConfig) {
  return `${BUILDER_URL}/#t=${await encodeTheme(theme)}`
}

function summary(theme: ThemeConfig) {
  const src = (s: ThemeConfig['neutral']) => s.type === 'palette' ? s.name : `${s.name} (${s.hex})`
  return {
    name: theme.name,
    description: theme.description ?? '',
    primary: src(theme.colors.primary.source),
    secondary: src(theme.colors.secondary.source),
    neutral: src(theme.neutral),
    radius: theme.radius,
    fonts: theme.fonts,
    icons: theme.icons.set,
    components: Object.keys(theme.components)
  }
}

/* ------------------------------------------------------------------- tools */

server.registerTool('list_options', {
  title: 'List theme options',
  description: 'Everything a theme spec can use: palettes, neutrals, shades, fonts, icon sets, sizes, token keys and recipes.',
  annotations: { readOnlyHint: true }
}, async () => json({
  semanticColors: SEMANTIC_COLORS,
  palettes: Object.fromEntries(PALETTE_NAMES.map(n => [n, toHex(paletteShades(n)![500])])),
  neutrals: Object.fromEntries(NEUTRAL_NAMES.map(n => [n, toHex(paletteShades(n)![500])])),
  shades: SHADES,
  sizes: SIZES,
  iconSets: ICON_SETS,
  fonts: { sans: SANS_FONTS, display: DISPLAY_FONTS, mono: MONO_FONTS, note: 'Any Google Font name works.' },
  tokens: tokenKeys,
  recipes: RECIPES.map(r => ({ id: r.id, category: RECIPE_CATEGORIES[r.category], label: r.label, description: r.description, components: Object.keys(r.components) }))
}))

server.registerTool('list_themes', {
  title: 'List library themes',
  description: 'Themes in the shared library, with their main choices. Use one as base_theme or apply it directly.',
  annotations: { readOnlyHint: true }
}, async () => {
  try {
    return json({ library: libraryDir(), themes: (await listLibrary()).map(summary) })
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('get_theme', {
  title: 'Get a library theme',
  description: 'The full theme object of a library theme.',
  inputSchema: { name: z.string() },
  annotations: { readOnlyHint: true }
}, async ({ name }) => {
  try {
    return json(await readLibraryTheme(name))
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('generate_palette', {
  title: 'Generate a color scale',
  description: 'Turn one CSS color into an 11-step 50–950 OKLCH scale like Tailwind\'s.',
  inputSchema: {
    color: z.string().describe('Any CSS color, e.g. "#e11d74"'),
    anchor: shade.optional().describe('Shade the color is pinned to (default: nearest by lightness)')
  },
  annotations: { readOnlyHint: true }
}, async ({ color, anchor }) => {
  if (!isValidColor(color)) return fail(`"${color}" is not a CSS color`)
  const pinned = (anchor as Shade | undefined) ?? nearestShade(color)
  const shades = generateShades(color, pinned)
  return json({ anchor: pinned, shades, hex: Object.fromEntries(SHADES.map(s => [s, toHex(shades[s])])) })
})

server.registerTool('create_theme', {
  title: 'Create a theme',
  description: 'Build a full theme from a compact spec. Returns the theme object, a contrast report (fix every entry in `issues`), and a builder_url. Pass save: true to add it to the shared library.',
  inputSchema: { ...specSchema, save: z.boolean().optional().describe('Also save to the theme library') }
}, async ({ base_theme, header_height, save, ...rest }) => {
  try {
    const spec: ThemeSpec = { ...rest, headerHeight: header_height } as ThemeSpec
    if (base_theme) spec.base = await readLibraryTheme(base_theme)
    const theme = buildTheme(spec)
    const report = contrastReport(theme)
    const saved = save ? await saveLibraryTheme(theme) : undefined
    return json({
      theme,
      contrast: { issues: report.issues, wcagWarnings: report.wcagWarnings.length, colors: report.colors },
      saved,
      builder_url: await builderUrl(theme)
    })
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('check_contrast', {
  title: 'Check theme contrast',
  description: 'WCAG contrast of solid labels, colors on the background and text tokens, in both modes. `issues` are worse than Nuxt UI\'s defaults; `wcagWarnings` miss strict WCAG AA.',
  inputSchema: { theme: themeRef },
  annotations: { readOnlyHint: true }
}, async ({ theme }) => {
  try {
    return json(contrastReport(await resolveTheme(theme)))
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('export_theme', {
  title: 'Export theme files',
  description: 'The files for a Nuxt UI v4 project: main.css, app.config.ts, nuxt.config.ts snippet and theme JSON. Use apply_theme to write them into a project instead.',
  inputSchema: { theme: themeRef },
  annotations: { readOnlyHint: true }
}, async ({ theme }) => {
  try {
    const t = await resolveTheme(theme)
    return {
      content: generateExportFiles(t).map(f => ({ type: 'text' as const, text: `// ${f.path}\n${f.content}` }))
    }
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('apply_theme', {
  title: 'Apply a theme to a Nuxt project',
  description: [
    'Write a theme into a Nuxt UI v4 project: {srcDir}/assets/css/nuxt-theme.css (generated), one @import line in the main CSS,',
    '{srcDir}/app.config.ts (only created, or regenerated when it was generated before) and nuxt-theme.json.',
    'nuxt.config is never edited: follow the returned nextSteps. Use dry_run first to preview.'
  ].join(' '),
  inputSchema: {
    project_dir: z.string().describe('Absolute path of the Nuxt project root (where nuxt.config is)'),
    theme: themeRef,
    dry_run: z.boolean().optional().describe('Return the planned files without writing'),
    overwrite_app_config: z.boolean().optional().describe('Replace a hand-written app.config.ts (it is otherwise left alone)')
  },
  annotations: { destructiveHint: true }
}, async ({ project_dir, theme, dry_run, overwrite_app_config }) => {
  try {
    const t = await resolveTheme(theme)
    const result = await applyTheme(t, project_dir, { dryRun: dry_run, overwriteAppConfig: overwrite_app_config })
    return json({
      ...result,
      files: result.files.map(f => ({ ...f, content: dry_run || f.action === 'skipped' ? f.content : undefined })),
      builder_url: await builderUrl(t)
    })
  }
  catch (error) {
    return fail(error)
  }
})

server.registerTool('read_project_theme', {
  title: 'Read a project\'s theme',
  description: 'The theme previously applied to a project (its nuxt-theme.json), to tweak and re-apply.',
  inputSchema: { project_dir: z.string() },
  annotations: { readOnlyHint: true }
}, async ({ project_dir }) => {
  try {
    const { readFile } = await import('node:fs/promises')
    const { join } = await import('node:path')
    const theme = checked(normalizeTheme(JSON.parse(await readFile(join(project_dir, 'nuxt-theme.json'), 'utf8'))))
    return json({ theme, summary: summary(theme), builder_url: await builderUrl(theme) })
  }
  catch (error: any) {
    return fail(error?.code === 'ENOENT' ? 'This project has no nuxt-theme.json yet; create and apply a theme first.' : error)
  }
})

server.registerTool('save_theme', {
  title: 'Save to the theme library',
  description: 'Add or replace a theme in the shared library (themes/{name}.json), so it shows up in the builder and list_themes.',
  inputSchema: { theme: z.record(z.string(), z.unknown()).describe('Theme object from create_theme') }
}, async ({ theme }) => {
  try {
    const t = checked(normalizeTheme(theme as Partial<ThemeConfig>))
    return json({ saved: await saveLibraryTheme(t), builder_url: await builderUrl(t) })
  }
  catch (error) {
    return fail(error)
  }
})

/* ----------------------------------------------------------------- prompts */

server.registerPrompt('design_theme', {
  title: 'Design a Nuxt UI theme',
  description: 'Guided brief for designing and applying a theme to the current project.',
  argsSchema: {
    brief: z.string().describe('Brand, mood or audience, e.g. "calm fintech dashboard, navy and mint"'),
    project_dir: z.string().optional().describe('Project root to apply the theme to')
  }
}, ({ brief, project_dir }) => ({
  messages: [{
    role: 'user',
    content: {
      type: 'text',
      text: [
        `Design a Nuxt UI v4 theme for: ${brief}`,
        '',
        '1. Call list_options, and list_themes to find a close base_theme.',
        '2. Choose primary/secondary/tertiary (palette names or brand hex colors), a neutral that suits the mood, radius, fonts (body + optional heading), an icon set and 1–4 recipes.',
        '3. Call create_theme. Fix every contrast `issue` (raise the light shade, e.g. 600, or adjust tokens) and call it again until issues is empty.',
        project_dir
          ? `4. Call apply_theme with project_dir "${project_dir}" (dry_run first if the project already has app.config.ts), then do every nextStep.`
          : '4. Ask which project to apply it to, then call apply_theme and do every nextStep.',
        '5. Tell the user what you chose and why, and give them the builder_url to fine-tune it visually.'
      ].join('\n')
    }
  }]
}))

/* ------------------------------------------------------------------- start */

await server.connect(new StdioServerTransport())
console.error(`[nuxt-themes] MCP server ready (library: ${libraryDir()})`)

