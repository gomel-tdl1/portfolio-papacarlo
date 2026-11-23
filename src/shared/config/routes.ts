export const ROUTES = {
  home: '/',
  cv: '/cv',
  /** Generated at build time from /cv (npm run build:pdf). */
  cvPdf: '/cv.pdf',
  caseStudy: (slug: string) => `/work/${slug}`,
  caseStudyPattern: '/work/:slug',
} as const

/** DOM ids of the landing sections, shared by the sections themselves and the navigation. */
export const ANCHORS = {
  hero: 'top',
  expertise: 'expertise',
  highlights: 'work',
  principles: 'how-i-work',
  experience: 'experience',
  sideProjects: 'side-projects',
  contact: 'contact',
} as const

export type Anchor = (typeof ANCHORS)[keyof typeof ANCHORS]

export const anchorHref = (anchor: Anchor) => `${ROUTES.home}#${anchor}`
