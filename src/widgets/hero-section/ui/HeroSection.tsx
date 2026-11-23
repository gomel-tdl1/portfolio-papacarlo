import { anchorHref, ANCHORS, PROFILE, ROUTES } from '@/shared/config'
import { toBinaryIndex } from '@/shared/lib/binary'
import { ASSEMBLE_PROPS, Counter } from '@/shared/lib/motion'
import { ButtonLink, Container, Hairline, Label } from '@/shared/ui'

import styles from './HeroSection.module.css'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L1 · Hero. */
export function HeroSection() {
  return (
    <section
      id={ANCHORS.hero}
      className={styles.hero}
      aria-labelledby="hero-title"
      {...ASSEMBLE_PROPS}
    >
      <Container className={styles.inner}>
        <div className={styles.intro}>
          <Label as="p">{PROFILE.eyebrow}</Label>
          <h1 id="hero-title" className={styles.name}>
            {PROFILE.name}
          </h1>
          <p className={styles.lead}>
            {PROFILE.lead.muted} <span className={styles.leadStrong}>{PROFILE.lead.strong}</span>
          </p>
          <div className={styles.actions}>
            <ButtonLink href={anchorHref(ANCHORS.contact)}>Book a call</ButtonLink>
            <ButtonLink href={ROUTES.cvPdf} variant="ghost" download>
              Download CV
            </ButtonLink>
          </div>
        </div>

        <dl className={styles.facts}>
          <Hairline />
          {PROFILE.facts.map((fact, i) => (
            <div key={fact.value} className={styles.fact}>
              <Label as="dt">{toBinaryIndex(i + 1)}</Label>
              <dd>
                <Counter text={fact.value} className={styles.factValue} />
                <p className={styles.factCaption}>{fact.caption}</p>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
