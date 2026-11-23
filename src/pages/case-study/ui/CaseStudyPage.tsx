import { useParams } from 'react-router'

import { PagePlaceholder } from '@/shared/ui'

/** Design: Doop canvas, page "02", frame P1 — case study. */
export function CaseStudyPage() {
  const { slug = '' } = useParams()
  return <PagePlaceholder title={`Case: ${slug}`}>Case study — in progress.</PagePlaceholder>
}
