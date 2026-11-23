import { Link, NavLink } from 'react-router'

import { PROFILE, ROUTES } from '@/shared/config'
import { cx } from '@/shared/lib/classnames'
import { ASSEMBLE_PROPS, SOLID_ATTR } from '@/shared/lib/motion'
import { Container } from '@/shared/ui'

import { NAV_ITEMS } from '../config/navigation'
import styles from './SiteHeader.module.css'

export function SiteHeader() {
  return (
    <header className={styles.header} data-no-print="" {...ASSEMBLE_PROPS}>
      <Container className={styles.inner}>
        <Link to={ROUTES.home} className={styles.logo} aria-label={`${PROFILE.name} — home`}>
          {PROFILE.handle}
        </Link>

        <nav aria-label="Main" className={styles.nav}>
          {NAV_ITEMS.map(({ label, href }) =>
            // In-page anchors are never "the current page"; only real routes get aria-current.
            href.includes('#') ? (
              <Link key={label} to={href} className={styles.link}>
                {label}
              </Link>
            ) : (
              <NavLink key={label} to={href} className={cx(styles.link)}>
                {label}
              </NavLink>
            ),
          )}
        </nav>

        <p className={styles.status}>
          <span className={styles.dot} aria-hidden="true" {...{ [SOLID_ATTR]: '' }} />
          {PROFILE.availability} · {PROFILE.location}
        </p>
      </Container>
    </header>
  )
}
