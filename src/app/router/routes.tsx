import type { RouteObject } from 'react-router'

import { CaseStudyPage } from '@/pages/case-study'
import { CvPage } from '@/pages/cv'
import { HomePage } from '@/pages/home'
import { NotFoundPage } from '@/pages/not-found'
import { ROUTES } from '@/shared/config'

import { RootLayout } from '../layout/RootLayout'

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: ROUTES.cv, Component: CvPage },
      { path: ROUTES.caseStudyPattern, Component: CaseStudyPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
]
