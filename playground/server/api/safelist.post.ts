import { writeFile } from 'node:fs/promises'

/**
 * Write the classes typed into the component editor to a file Tailwind scans
 * (see main.css), so the dev server generates CSS for them on the fly.
 */
export default defineEventHandler(async (event) => {
  assertSameOrigin(event)
  const { classes } = await readBody<{ classes?: string }>(event)
  const text = String(classes ?? '').slice(0, 200_000)
  await writeFile(useRuntimeConfig().safelistFile as string, text + '\n')
  return { ok: true }
})
