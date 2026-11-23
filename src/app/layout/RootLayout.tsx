import { Outlet, ScrollRestoration } from 'react-router'

import { BinaryRain } from '@/widgets/binary-rain'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

import styles from './RootLayout.module.css'

const MAIN_ID = 'main'

/** Shared shell for every page: the 0/1 rain sits behind header, content and footer. */
export function RootLayout() {
  return (
    <>
      <BinaryRain />
      <div className={styles.shell}>
        <a href={`#${MAIN_ID}`} className={styles.skip}>
          Skip to content
        </a>
        <SiteHeader />
        <main id={MAIN_ID} className={styles.main}>
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      <ScrollRestoration />
    </>
  )
}
