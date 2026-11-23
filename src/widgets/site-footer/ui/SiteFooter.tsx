import { PROFILE } from '@/shared/config'
import { toBinaryBytes } from '@/shared/lib/binary'
import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { Container, Hairline } from '@/shared/ui'

import styles from './SiteFooter.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer} data-no-print="" {...ASSEMBLE_PROPS}>
      <Container>
        <div className={styles.inner}>
          <Hairline />
          <span>
            © {__BUILD_YEAR__} {PROFILE.name}
          </span>
          <span className={styles.signature} aria-label={`${PROFILE.initials} in binary`}>
            {toBinaryBytes(PROFILE.initials)}
          </span>
          <span className={styles.credit}>Made by hand · and a little AI</span>
        </div>
      </Container>
    </footer>
  )
}
