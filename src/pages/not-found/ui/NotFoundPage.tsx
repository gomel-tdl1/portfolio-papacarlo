import { Link } from 'react-router'

import { ROUTES } from '@/shared/config'
import { PagePlaceholder } from '@/shared/ui'

export function NotFoundPage() {
  return (
    <PagePlaceholder title="0100 0100 — not found.">
      Nothing lives at this address. <Link to={ROUTES.home}>Back to the start →</Link>
    </PagePlaceholder>
  )
}
