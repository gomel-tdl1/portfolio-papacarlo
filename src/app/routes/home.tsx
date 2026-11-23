import { HomePage } from '@/pages/home'
import { PROFILE } from '@/shared/config'
import { pageMeta, personSchema } from '@/shared/lib/seo'

export const meta = () => [
  ...pageMeta({ description: `${PROFILE.role}. ${PROFILE.lead.muted} ${PROFILE.lead.strong}` }),
  personSchema(PROFILE),
]

export default HomePage
