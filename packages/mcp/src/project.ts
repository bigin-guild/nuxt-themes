import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { generateAppConfigUi, generateThemeCss, SEMANTIC_COLORS, type ThemeConfig } from '@nuxt-themes/core'

const MARKER = '@nuxt-themes:generated'

export interface PlannedFile {
  path: string
  action: 'create' | 'overwrite' | 'update' | 'unchanged' | 'skipped'
  reason?: string
  content?: string
}

export interface ApplyResult {
  projectDir: string
  dryRun: boolean
  files: PlannedFile[]
  /** Things the agent still has to do by hand (merge config, install packages…). */
  nextSteps: string[]
}

function toTs(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent)
  const inner = '  '.repeat(indent + 1)
  if (Array.isArray(value)) return `[${value.map(v => toTs(v, indent)).join(', ')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
    if (!entries.length) return '{}'
    return `{\n${entries.map(([k, v]) => `${inner}${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: ${toTs(v, indent + 1)}`).join(',\n')}\n${pad}}`
  }
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`
  return String(value)
}

async function readText(path: string) {
  try {
    return await readFile(path, 'utf8')
  }
  catch {
    return undefined
  }
}

function findNuxtConfig(projectDir: string) {
  return ['nuxt.config.ts', 'nuxt.config.mts', 'nuxt.config.js', 'nuxt.config.mjs']
    .map(f => join(projectDir, f))
    .find(p => existsSync(p))
}

/** Resolve a `css: ['~/assets/css/main.css']` entry to a file path. */
function resolveCssEntry(entry: string, projectDir: string, srcDir: string) {
  if (entry.startsWith('~/') || entry.startsWith('@/')) return join(srcDir, entry.slice(2))
  if (entry.startsWith('~~/') || entry.startsWith('@@/')) return join(projectDir, entry.slice(3))
  if (entry.startsWith('./') || entry.startsWith('../')) return resolve(projectDir, entry)
  return undefined
}

/**
 * Write a theme into a Nuxt UI v4 project:
 * - {srcDir}/assets/css/nuxt-theme.css: the generated theme CSS (always regenerated)
 * - the main CSS file: gains one `@import "./nuxt-theme.css"` line
 * - {srcDir}/app.config.ts: created, or regenerated if it carries the generated marker
 * - nuxt-theme.json: the full theme, to edit or re-apply later
 * nuxt.config is never edited; the required snippet comes back in nextSteps.
 */
export async function applyTheme(theme: ThemeConfig, projectDir: string, { dryRun = false, overwriteAppConfig = false } = {}): Promise<ApplyResult> {
  const root = resolve(projectDir)
  const nuxtConfigPath = findNuxtConfig(root)
  if (!nuxtConfigPath) throw new Error(`No nuxt.config.* in ${root}. Pass the root of a Nuxt project.`)
  const nuxtConfig = (await readText(nuxtConfigPath)) ?? ''

  const srcDir = existsSync(join(root, 'app')) ? join(root, 'app') : root
  const files: PlannedFile[] = []
  const nextSteps: string[] = []

  /* 1. nuxt-theme.css */
  const themeCssPath = join(srcDir, 'assets/css/nuxt-theme.css')
  const themeCss = `/* ${MARKER} — theme "${theme.name}". Regenerate with the nuxt-themes MCP (apply_theme) instead of editing. */\n\n${generateThemeCss(theme)}`
  const oldThemeCss = await readText(themeCssPath)
  files.push({ path: themeCssPath, action: oldThemeCss === undefined ? 'create' : oldThemeCss === themeCss ? 'unchanged' : 'overwrite', content: themeCss })

  /* 2. main CSS file */
  const cssEntries = [...nuxtConfig.matchAll(/['"`]([^'"`]+\.css)['"`]/g)].map(m => m[1]!)
  const mainCssPath = cssEntries.map(e => resolveCssEntry(e, root, srcDir)).find(Boolean) ?? join(srcDir, 'assets/css/main.css')
  const importPath = `./${relative(dirname(mainCssPath), themeCssPath).split('\\').join('/')}`.replace(/^\.\/\.\.\//, '../')
  const importLine = `@import "${importPath}";`
  const mainCss = await readText(mainCssPath)
  if (mainCss === undefined) {
    files.push({ path: mainCssPath, action: 'create', content: `@import "tailwindcss";\n@import "@nuxt/ui";\n${importLine}\n` })
  }
  else if (mainCss.includes('nuxt-theme.css')) {
    files.push({ path: mainCssPath, action: 'unchanged' })
  }
  else {
    const lines = mainCss.split('\n')
    const lastImport = lines.reduce((acc, line, i) => (/^\s*@import\b/.test(line) ? i : acc), -1)
    lines.splice(lastImport + 1, 0, importLine)
    files.push({ path: mainCssPath, action: 'update', reason: `adds ${importLine}`, content: lines.join('\n') })
    if (!/@import\s+["']@nuxt\/ui["']/.test(mainCss)) nextSteps.push(`${mainCssPath} does not import "@nuxt/ui". It needs @import "tailwindcss"; and @import "@nuxt/ui"; before the theme import.`)
  }
  if (!cssEntries.length) {
    nextSteps.push(`Register the stylesheet in nuxt.config: css: ['~/${relative(srcDir, mainCssPath).split('\\').join('/')}']`)
  }

  /* 3. app.config.ts */
  const appConfigPath = join(srcDir, 'app.config.ts')
  const ui = generateAppConfigUi(theme)
  const appConfig = `// ${MARKER} — theme "${theme.name}". Regenerate with the nuxt-themes MCP (apply_theme).\nexport default defineAppConfig({\n  ui: ${toTs(ui, 1)}\n})\n`
  const oldAppConfig = await readText(appConfigPath)
  if (oldAppConfig === undefined) {
    files.push({ path: appConfigPath, action: 'create', content: appConfig })
  }
  else if (oldAppConfig.includes(MARKER) || overwriteAppConfig) {
    files.push({ path: appConfigPath, action: oldAppConfig === appConfig ? 'unchanged' : 'overwrite', content: appConfig })
  }
  else {
    files.push({ path: appConfigPath, action: 'skipped', reason: 'existing hand-written app.config.ts; merge the ui object below into it', content: appConfig })
    nextSteps.push(`Merge this into the \`ui\` key of ${appConfigPath} (replace ui.colors / ui.icons, deep-merge component keys):\nui: ${toTs(ui, 0)}`)
  }

  /* 4. nuxt-theme.json */
  const jsonPath = join(root, 'nuxt-theme.json')
  const json = JSON.stringify(theme, null, 2) + '\n'
  const oldJson = await readText(jsonPath)
  files.push({ path: jsonPath, action: oldJson === undefined ? 'create' : oldJson === json ? 'unchanged' : 'overwrite', content: json })

  /* nuxt.config checks */
  if (!/['"]@nuxt\/ui['"]/.test(nuxtConfig)) nextSteps.push(`Add '@nuxt/ui' to modules in ${nuxtConfigPath} (and install it: pnpm add @nuxt/ui tailwindcss).`)
  const needsTertiary = !/['"]tertiary['"]/.test(nuxtConfig)
  const needsDefaults = theme.defaults.color !== 'primary' || theme.defaults.size !== 'md'
  if (needsTertiary || needsDefaults) {
    const themeOpts: Record<string, unknown> = { colors: [...SEMANTIC_COLORS] }
    if (needsDefaults) themeOpts.defaultVariants = { color: theme.defaults.color, size: theme.defaults.size }
    nextSteps.push(`Merge into ${nuxtConfigPath} (registers the tertiary color${needsDefaults ? ' and global default variants' : ''}):\nui: ${toTs({ theme: themeOpts }, 0)}`)
  }

  /* dependencies */
  const pkg = JSON.parse((await readText(join(root, 'package.json'))) ?? '{}')
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  if (theme.icons.set !== 'lucide' && !deps[`@iconify-json/${theme.icons.set}`]) {
    nextSteps.push(`Install the icon set: pnpm add -D @iconify-json/${theme.icons.set}`)
  }
  if (!deps['@nuxt/ui']) nextSteps.push('Install Nuxt UI v4: pnpm add @nuxt/ui tailwindcss')

  if (!dryRun) {
    for (const f of files) {
      if (f.content === undefined || f.action === 'unchanged' || f.action === 'skipped') continue
      await mkdir(dirname(f.path), { recursive: true })
      await writeFile(f.path, f.content)
    }
  }

  return { projectDir: root, dryRun, files, nextSteps }
}
