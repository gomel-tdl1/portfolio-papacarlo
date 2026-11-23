import type { Config } from '@react-router/dev/config'

export default {
  appDirectory: 'src/app',
  // Static site: every route is rendered to HTML at build time, so content is readable
  // without JavaScript and by crawlers / link previews. JS then hydrates the interactivity.
  ssr: false,
  // Static paths come from the route config; case-study slugs (/work/:slug) will be
  // appended here from content. Unknown URLs are served by the SPA fallback.
  prerender: ({ getStaticPaths }) => getStaticPaths(),
} satisfies Config
