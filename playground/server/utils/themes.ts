import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,63}$/

export function themesDir() {
  return useRuntimeConfig().themesDir as string
}

/** Resolve a theme file path, refusing anything that is not a plain slug. */
export function themePath(name: string | undefined) {
  if (!name || !NAME_RE.test(name)) {
    throw createError({ statusCode: 400, statusMessage: 'Theme name must be a lowercase slug (a-z, 0-9, -)' })
  }
  return join(themesDir(), `${name}.json`)
}

export async function listThemes() {
  await mkdir(themesDir(), { recursive: true })
  const files = (await readdir(themesDir())).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()
  const out = []
  for (const file of files) {
    try {
      const data = JSON.parse(await readFile(join(themesDir(), file), 'utf8'))
      out.push({ name: file.replace(/\.json$/, ''), description: data.description ?? '', theme: data })
    }
    catch (error) {
      console.warn(`[themes] Skipping unreadable ${file}:`, error)
    }
  }
  return out
}

export async function readTheme(name: string) {
  try {
    return JSON.parse(await readFile(themePath(name), 'utf8'))
  }
  catch (error: any) {
    if (error?.code === 'ENOENT') throw createError({ statusCode: 404, statusMessage: `Theme "${name}" not found` })
    throw error
  }
}

export async function writeTheme(name: string, data: unknown) {
  await mkdir(themesDir(), { recursive: true })
  await writeFile(themePath(name), JSON.stringify(data, null, 2) + '\n')
}

export async function deleteTheme(name: string) {
  await rm(themePath(name), { force: true })
}
