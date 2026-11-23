import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router'

import { usePageAssemble } from '@/shared/lib/motion'
import { BinaryRain } from '@/widgets/binary-rain'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

import styles from './RootLayout.module.css'

const MAIN_ID = 'main'

/**
 * Shared shell for every page. The 0/1 rain sits behind everything; each block marked
 * `data-assemble` builds itself out of falling glyphs the first time it scrolls into view.
 */
export function RootLayout() {
  const shellRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  usePageAssemble(shellRef, pathname)

  return (
    <>
      <BinaryRain />
      <div ref={shellRef} className={styles.shell}>
        <a href={`#${MAIN_ID}`} className={styles.skip} data-no-print="">
          Skip to content
        </a>
        <SiteHeader />
        <main id={MAIN_ID} className={styles.main}>
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </>
  )
}
