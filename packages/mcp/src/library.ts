import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeTheme, slugify, type ThemeConfig } from '@nuxt-themes/core'

/** The theme library: NUXT_THEMES_DIR, else the repo's themes/ folder next to this package. */
export function libraryDir() {
  return process.env.NUXT_THEMES_DIR
    ? resolve(process.env.NUXT_THEMES_DIR)
    : fileURLToPath(new URL('../../../themes/', import.meta.url))
}

export async function listLibrary(): Promise<ThemeConfig[]> {
  const dir = libraryDir()
  let files: string[] = []
  try {
    files = (await readdir(dir)).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()
  }
  catch (error: any) {
    if (error?.code !== 'ENOENT') throw error
  }
  const out: ThemeConfig[] = []
  for (const file of files) {
    try {
      out.push(normalizeTheme({ ...JSON.parse(await readFile(join(dir, file), 'utf8')), name: file.replace(/\.json$/, '') }))
    }
    catch (error) {
      console.error(`[nuxt-themes] skipping unreadable ${file}:`, error)
    }
  }
  return out
}

export async function readLibraryTheme(name: string): Promise<ThemeConfig> {
  const all = await listLibrary()
  const theme = all.find(t => t.name === slugify(name))
  if (!theme) throw new Error(`No theme "${name}" in the library. Available: ${all.map(t => t.name).join(', ')}`)
  return theme
}

export async function saveLibraryTheme(theme: ThemeConfig) {
  const dir = libraryDir()
  await mkdir(dir, { recursive: true })
  const name = slugify(theme.name)
  const path = join(dir, `${name}.json`)
  await writeFile(path, JSON.stringify({ ...theme, name }, null, 2) + '\n')
  return path
}
