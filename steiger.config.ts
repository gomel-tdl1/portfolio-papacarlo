import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // "insignificant-slice" asks to merge slices that have a single consumer. Here that is
    // deliberate: every landing section is a self-contained widget the home page composes,
    // and every content entity owns one content file with its schema, even if one widget
    // reads it today. Keeping them apart is what makes sections easy to add and reorder.
    rules: { 'fsd/insignificant-slice': 'off' },
  },
])
