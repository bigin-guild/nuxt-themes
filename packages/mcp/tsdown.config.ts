import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'node',
  target: 'node20',
  // Bundle the workspace core package; keep real npm dependencies external.
  noExternal: ['@nuxt-themes/core'],
  dts: false,
  clean: true
})
