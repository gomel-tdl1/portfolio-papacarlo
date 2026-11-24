import type { Config } from '@react-router/dev/config'

export default {
  appDirectory: 'src/app',
  // Static site: every route is rendered to HTML at build time, so content is readable
  // without JavaScript and by crawlers / link previews. JS then hydrates the interactivity.
  ssr: false,
  // `true` pre-renders every static path (/ and /cv); unknown URLs get the SPA fallback (404).
  prerender: true,
} satisfies Config
