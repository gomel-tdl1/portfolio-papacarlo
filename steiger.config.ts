import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Landing sections are composed by a single page on purpose: each one is a
    // self-contained block that can be reordered or reused on other pages later.
    files: ['./src/widgets/**'],
    rules: { 'fsd/insignificant-slice': 'off' },
  },
])
