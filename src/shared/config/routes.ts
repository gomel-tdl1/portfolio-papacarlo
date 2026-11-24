export const ROUTES = {
  home: '/',
  cv: '/cv',
  /** Default-focus CV, generated at build time from /cv (npm run build:pdf). */
  cvPdf: '/cv.pdf',
} as const

/** PDF of the CV for a focus: the default focus is /cv.pdf, others /cv-<focus>.pdf. */
export const cvPdfPath = (focusId: string | null) => (focusId ? `/cv-${focusId}.pdf` : ROUTES.cvPdf)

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
