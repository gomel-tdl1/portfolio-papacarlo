import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router'

import { ASSEMBLE_ROOT_ATTR, usePageAssemble } from '@/shared/lib/motion'
import { BinaryRain } from '@/widgets/binary-rain'
import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'

import styles from './RootLayout.module.css'

const MAIN_ID = 'main'

/**
 * Shared shell for every page. The 0/1 rain sits behind everything; the shell itself
 * assembles out of falling glyphs the first time each page is visited.
 */
export function RootLayout() {
  const shellRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  usePageAssemble(shellRef, pathname)

  return (
    <>
      <BinaryRain />
      <div ref={shellRef} className={styles.shell} {...{ [ASSEMBLE_ROOT_ATTR]: '' }}>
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
