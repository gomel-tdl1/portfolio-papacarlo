import { readFileSync } from 'node:fs'

import type { Config } from '@react-router/dev/config'
import { parse } from 'yaml'

/** Case-study slugs from the content, so every /work/<slug> page is pre-rendered too. */
function caseStudyPaths(): string[] {
  const content = parse(readFileSync('content/projects.yaml', 'utf8')) as {
    projects?: { slug?: unknown }[]
  }
  return (content.projects ?? [])
    .map((project) => project.slug)
    .filter((slug): slug is string => typeof slug === 'string')
    .map((slug) => `/work/${slug}`)
}

export default {
  appDirectory: 'src/app',
  // Static site: every route is rendered to HTML at build time, so content is readable
  // without JavaScript and by crawlers / link previews. JS then hydrates the interactivity.
  ssr: false,
  // Unknown URLs are served by the SPA fallback.
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), ...caseStudyPaths()],
} satisfies Config
