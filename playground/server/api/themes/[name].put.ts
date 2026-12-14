import { normalizeTheme, validateTheme } from '@nuxt-themes/core'

export default defineEventHandler(async (event) => {
  assertSameOrigin(event)
  const name = getRouterParam(event, 'name')!
  const body = await readBody(event)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Body must be a theme object' })
  }
  const theme = normalizeTheme({ ...body, name })
  const errors = validateTheme(theme)
  if (errors.length) throw createError({ statusCode: 422, statusMessage: errors.join('; ') })
  await writeTheme(name, theme)
  return { ok: true, name }
})
