import { ANCHORS, SITE } from '@/shared/config'
import { Container } from '@/shared/ui'

import styles from './HeroSection.module.css'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L1 — hero. */
export function HeroSection() {
  return (
    <section id={ANCHORS.hero} className={styles.hero} aria-labelledby="hero-title">
      <Container>
        <p className={styles.eyebrow}>{SITE.role} · AI · Web3</p>
        <h1 id="hero-title" className={styles.name}>
          {SITE.owner}
        </h1>
        <p className={styles.lead}>
          I turn ideas into products people actually use —{' '}
          <span className={styles.leadStrong}>
            and make sure they keep working when thousands of them show up at once.
          </span>
        </p>
      </Container>
    </section>
  )
}
