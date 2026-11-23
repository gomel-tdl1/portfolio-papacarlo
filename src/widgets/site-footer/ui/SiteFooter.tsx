import { SITE } from '@/shared/config'
import { toBinaryBytes } from '@/shared/lib/binary'
import { Container, Hairline } from '@/shared/ui'

import styles from './SiteFooter.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.inner}>
          <Hairline />
          <span>
            © {SITE.year} {SITE.owner}
          </span>
          <span className={styles.signature} aria-label={`${SITE.initials} in binary`}>
            {toBinaryBytes(SITE.initials)}
          </span>
          <span className={styles.credit}>Made by hand · and a little AI</span>
        </div>
      </Container>
    </footer>
  )
}
