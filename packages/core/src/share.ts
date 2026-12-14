import { normalizeTheme, type ThemeConfig } from './theme'

function toBase64Url(bytes: Uint8Array) {
  let s = ''
  bytes.forEach(b => (s += String.fromCharCode(b)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string) {
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(s, c => c.charCodeAt(0))
}

/** Compress a theme into the `#t=` fragment the builder understands. */
export async function encodeTheme(theme: ThemeConfig) {
  const stream = new Blob([JSON.stringify(theme)]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return toBase64Url(new Uint8Array(await new Response(stream).arrayBuffer()))
}

export async function decodeTheme(text: string): Promise<ThemeConfig> {
  const stream = new Blob([fromBase64Url(text)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return normalizeTheme(JSON.parse(await new Response(stream).text()))
}
