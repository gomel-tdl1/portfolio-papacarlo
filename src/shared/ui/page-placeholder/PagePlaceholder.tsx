import type { ReactNode } from 'react'

import { Container } from '../container'
import styles from './PagePlaceholder.module.css'

interface PagePlaceholderProps {
  title: string
  children?: ReactNode
}

/** Simple centred page body for pages that are not designed yet or have no content (404). */
export function PagePlaceholder({ title, children }: PagePlaceholderProps) {
  return (
    <Container className={styles.placeholder}>
      <h1 className={styles.title}>{title}</h1>
      {children ? <div className={styles.text}>{children}</div> : null}
    </Container>
  )
}
