export const SANS_FONTS = [
  'Public Sans', 'Inter', 'Geist', 'Be Vietnam Pro', 'DM Sans', 'Figtree', 'Google Sans Flex', 'IBM Plex Sans', 'Lexend',
  'Manrope', 'Montserrat', 'Noto Sans', 'Nunito', 'Outfit', 'Plus Jakarta Sans', 'Poppins', 'Raleway',
  'Roboto', 'Sora', 'Source Sans 3', 'Space Grotesk', 'Work Sans'
]

export const DISPLAY_FONTS = [
  'Bricolage Grotesque', 'Fraunces', 'Instrument Serif', 'Lora', 'Merriweather', 'Playfair Display',
  'Libre Baskerville', 'Space Grotesk', 'Syne', 'Unbounded', ...SANS_FONTS
].filter((v, i, a) => a.indexOf(v) === i)

export const MONO_FONTS = [
  'JetBrains Mono', 'Fira Code', 'Geist Mono', 'Google Sans Code', 'IBM Plex Mono', 'Roboto Mono', 'Source Code Pro', 'Space Mono', 'DM Mono'
]

/** Google Fonts stylesheet URL for a set of families (used by the live preview only). */
export function googleFontsUrl(families: string[]) {
  const list = [...new Set(families.filter(Boolean))]
  if (!list.length) return ''
  const params = list.map(f => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700`).join('&')
  return `https://fonts.googleapis.com/css2?${params}&display=swap`
}
