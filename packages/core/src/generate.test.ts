import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateThemeCss } from './generate'
import { createDefaultTheme } from './theme'

function block(css: string, selector: string) {
  return css.match(new RegExp(`^${selector.replace('.', '\\.')} \\{([^}]*)\\}`, 'm'))?.[1] ?? ''
}

test('a light override keeps the default dark value (theme CSS loads after Nuxt UI)', () => {
  const theme = createDefaultTheme()
  theme.colors.success.light = 700 // dark stays at the default 400
  theme.tokens.light['text-dimmed'] = 500 // dark token stays default
  const css = generateThemeCss(theme)
  assert.match(block(css, ':root'), /--ui-success: var\(--ui-color-success-700\)/)
  assert.match(block(css, '.dark'), /--ui-success: var\(--ui-color-success-400\)/)
  assert.match(block(css, '.dark'), /--ui-text-dimmed: /)
})

test('a dark-only override is written only in .dark', () => {
  const theme = createDefaultTheme()
  theme.colors.error.dark = 300
  const css = generateThemeCss(theme)
  assert.doesNotMatch(block(css, ':root'), /--ui-error:/)
  assert.match(block(css, '.dark'), /--ui-error: var\(--ui-color-error-300\)/)
})

test('the default theme writes no color or token variables', () => {
  const css = generateThemeCss(createDefaultTheme())
  assert.doesNotMatch(css, /--ui-(primary|success|text)/)
})
