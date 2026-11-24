import { useRef } from 'react'
import { Outlet } from 'react-router'

import { BinaryRain } from '@/widgets/binary-rain'

import styles from './RootLayout.module.css'
import { usePageTransitions } from './use-page-transitions'

const MAIN_ID = 'main'

/**
 * Shell for every page: the 0/1 rain behind everything and the current screen on top.
 * Moving between pages dissolves one screen into 0/1 and assembles the next.
 */
export function RootLayout() {
  const mainRef = useRef<HTMLElement>(null)
  usePageTransitions(mainRef)

  return (
    <>
      <BinaryRain />
      <a href={`#${MAIN_ID}`} className={styles.skip} data-no-print="">
        Skip to content
      </a>
      <main ref={mainRef} id={MAIN_ID} className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}
