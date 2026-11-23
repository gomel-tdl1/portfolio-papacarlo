import { parseContent } from '@/shared/lib/content'

import type { CaseStudy } from '../model/schema'
import { caseStudySchema } from '../model/schema'

// Every content/cases/<slug>.yaml file, bundled at build time.
const files = import.meta.glob<Record<string, unknown>>('/content/cases/*.yaml', {
  eager: true,
  import: 'default',
})

const CASES = new Map<string, CaseStudy>(
  Object.entries(files).map(([path, raw]) => {
    const file = path.replace('/content/', '')
    const study = parseContent(caseStudySchema, raw, file)
    if (!file.endsWith(`/${study.slug}.yaml`)) {
      throw new Error(`content/${file}: slug "${study.slug}" must match the file name`)
    }
    return [study.slug, study]
  }),
)

export const findCaseStudy = (slug: string): CaseStudy | undefined => CASES.get(slug)
