import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

import { cx } from '@/shared/lib/classnames'
import { SOLID_ATTR } from '@/shared/lib/motion'

import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'ghost' | 'icon' | 'chip'

const solid = { [SOLID_ATTR]: '' }

const classes = (variant: ButtonVariant, className?: string) =>
  cx(styles.button, variant === 'icon' ? cx(styles.ghost, styles.icon) : styles[variant], className)

/** Real <button>. Buttons are solid blocks for the assemble effect. */
export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={classes(variant, className)} {...solid} {...props} />
}

/** A link that looks like a button (navigation, mailto, downloads). */
export function ButtonLink({
  variant = 'primary',
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Exclude<ButtonVariant, 'chip'> }) {
  return (
    <a className={classes(variant, className)} {...solid} {...props}>
      {children}
    </a>
  )
}
