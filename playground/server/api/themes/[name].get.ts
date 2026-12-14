export default defineEventHandler(event => readTheme(getRouterParam(event, 'name')!))
