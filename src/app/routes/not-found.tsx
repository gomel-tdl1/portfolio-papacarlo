import { NotFoundPage } from '@/pages/not-found'
import { pageMeta } from '@/shared/lib/seo'

export const meta = () => pageMeta({ title: 'Not found', description: 'This page does not exist.' })

export default NotFoundPage
