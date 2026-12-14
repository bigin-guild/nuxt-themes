import type { H3Event } from 'h3'

/**
 * Refuse writes that do not come from the builder itself. Any page open in the
 * browser can send a "simple" cross-origin POST to localhost, so check the
 * fetch metadata / Origin headers and require a JSON body (which forces a CORS
 * preflight that this server never grants).
 */
export function assertSameOrigin(event: H3Event) {
  const site = getRequestHeader(event, 'sec-fetch-site')
  const origin = getRequestHeader(event, 'origin')
  const host = getRequestHeader(event, 'host')
  let crossOrigin = !!site && site !== 'same-origin' && site !== 'none'
  if (origin) {
    try {
      crossOrigin ||= new URL(origin).host !== host
    }
    catch {
      crossOrigin = true
    }
  }
  if (crossOrigin) throw createError({ statusCode: 403, statusMessage: 'Cross-origin requests are not allowed' })

  const method = event.method
  if ((method === 'POST' || method === 'PUT') && !getRequestHeader(event, 'content-type')?.includes('application/json')) {
    throw createError({ statusCode: 415, statusMessage: 'Expected application/json' })
  }
}
