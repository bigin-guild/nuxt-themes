export default defineEventHandler(async (event) => {
  assertSameOrigin(event)
  await deleteTheme(getRouterParam(event, 'name')!)
  return { ok: true }
})
