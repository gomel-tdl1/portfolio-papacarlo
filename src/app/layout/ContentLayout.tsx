import { Outlet } from 'react-router'

import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

import styles from './ContentLayout.module.css'

/** Layout for content pages: header, page, footer, transitioning as one screen. */
export default function ContentLayout() {
  return (
    <div className={styles.page} {...ASSEMBLE_PROPS}>
      <SiteHeader />
      <div className={styles.content}>
        <Outlet />
      </div>
      <SiteFooter />
    </div>
  )
}
