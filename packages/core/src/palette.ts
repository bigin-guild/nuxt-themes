import { clampChroma, converter, formatHex, parse, wcagContrast } from 'culori'
import { SHADES, type Shade, type ShadeMap } from './theme'

const toOklch = converter('oklch')

/** Average lightness (0–1) of Tailwind v4's chromatic palettes, per shade. */
const LIGHTNESS: Record<Shade, number> = {
  50: 0.975, 100: 0.945, 200: 0.89, 300: 0.82, 400: 0.72, 500: 0.63,
  600: 0.54, 700: 0.465, 800: 0.395, 900: 0.335, 950: 0.24
}

/** Chroma of each shade relative to the most saturated one. */
const CHROMA: Record<Shade, number> = {
  50: 0.12, 100: 0.24, 200: 0.42, 300: 0.66, 400: 0.88, 500: 1,
  600: 0.98, 700: 0.86, 800: 0.72, 900: 0.58, 950: 0.42
}

const round = (n: number, digits: number) => Number(n.toFixed(digits))

export function oklchString(color: { l: number, c: number, h?: number }) {
  return `oklch(${round(color.l * 100, 1)}% ${round(color.c, 3)} ${round(color.h ?? 0, 3)})`
}

export function isValidColor(value: string) {
  return !!parse(value)
}

export function toHex(value: string) {
  return formatHex(parse(value) ?? '#000000') ?? '#000000'
}

/** The shade whose typical lightness is closest to the color's. */
export function nearestShade(value: string): Shade {
  const c = toOklch(parse(value))
  if (!c) return 500
  return SHADES.reduce((best, shade) =>
    Math.abs(LIGHTNESS[shade] - c.l) < Math.abs(LIGHTNESS[best] - c.l) ? shade : best, 500 as Shade)
}

/**
 * Generate an 11-step scale (50–950) around a base color, in OKLCH.
 * The base color lands exactly on `anchor` (its nearest shade by default);
 * lightness offsets fade out toward both ends so 50 and 950 stay usable.
 */
export function generateShades(value: string, anchor: Shade = nearestShade(value)): ShadeMap {
  const base = toOklch(parse(value))
  if (!base) throw new Error(`Invalid color: ${value}`)
  const hue = base.h ?? 0
  const anchorIndex = SHADES.indexOf(anchor)
  const delta = base.l - LIGHTNESS[anchor]
  const peakChroma = base.c / CHROMA[anchor]

  const out = {} as ShadeMap
  SHADES.forEach((shade, i) => {
    if (shade === anchor) {
      out[shade] = oklchString({ l: base.l, c: base.c, h: hue })
      return
    }
    const distance = Math.abs(i - anchorIndex) / (i < anchorIndex ? anchorIndex : SHADES.length - 1 - anchorIndex)
    const l = Math.min(0.99, Math.max(0.12, LIGHTNESS[shade] + delta * (1 - distance)))
    const clamped = clampChroma({ mode: 'oklch', l, c: peakChroma * CHROMA[shade], h: hue }, 'oklch')
    out[shade] = oklchString({ l: clamped.l, c: clamped.c, h: hue })
  })
  return out
}

export function contrast(a: string, b: string) {
  return wcagContrast(a, b)
}

/** WCAG grade of a contrast ratio for normal-size text. */
export function contrastGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Fail' {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Fail'
}
