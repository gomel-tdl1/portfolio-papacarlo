import { CaseStudyPage } from '@/pages/case-study'
import { pageMeta } from '@/shared/lib/seo'

export const meta = () =>
  pageMeta({ title: 'Case study', description: 'How a project was built, step by step.' })

export default CaseStudyPage
