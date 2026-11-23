import { index, route, type RouteConfig } from '@react-router/dev/routes'

// Route modules in ./routes are thin adapters: they map a URL to a page slice and add
// framework exports (meta). Page UI lives in src/pages, following Feature-Sliced Design.
export default [
  index('routes/home.tsx'),
  route('cv', 'routes/cv.tsx'),
  route('work/:slug', 'routes/case-study.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig
