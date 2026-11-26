import { useRef, useState } from 'react'

import { TEAM_NEEDS } from '@/entities/team-need'
import { ANCHORS, contactLinks, PROFILE, ROUTES } from '@/shared/config'
import { cx } from '@/shared/lib/classnames'
import { firstItem } from '@/shared/lib/content'
import { useInView } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Button, ButtonLink, Hairline, Label, Section } from '@/shared/ui'

import { buildMessage, mailtoHref, typedParts } from '../model/message'
import { useTypewriter } from '../model/use-typewriter'
import styles from './ContactSection.module.css'

const FIRST_NAME = PROFILE.name.split(' ')[0] ?? PROFILE.name
const FIRST_NEED = firstItem(TEAM_NEEDS, 'needs.yaml')

/** Design: frame L7 · Why me & Contact. Picking a need answers it and drafts the message. */
export function ContactSection(position: SectionPosition) {
  const [picked, setPicked] = useState(0)
  const messageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(messageRef)

  const need = TEAM_NEEDS[picked] ?? FIRST_NEED

  const message = buildMessage(FIRST_NAME, need.ask)
  const typed = useTypewriter(message.text.length, picked, inView)
  const parts = typedParts(message, typed)
  const links = contactLinks(PROFILE.contacts)

  return (
    <Section id={ANCHORS.contact} {...position} label="Why me">
      <div className={styles.columns}>
        <div>
          <h2 className={styles.title}>What does your team need?</h2>
          <p className={styles.sub}>Pick one — I’ll tell you honestly how I’d help.</p>
          <div className={styles.chips} role="group" aria-label="What your team needs">
            {TEAM_NEEDS.map((item, i) => (
              <Button
                key={item.label}
                variant="chip"
                aria-pressed={i === picked}
                onClick={() => {
                  setPicked(i)
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <div key={need.label} className={styles.answer} aria-live="polite">
            <Hairline />
            <p className={styles.answerText}>{need.answer}</p>
            <Label as="p" className={styles.proof}>
              → {need.proof}
            </Label>
          </div>
        </div>

        <div>
          <h2 className={styles.title}>Let’s talk.</h2>
          <p className={cx(styles.sub, styles.subNote)}>Your message is half-written already.</p>
          <div ref={messageRef} className={styles.message}>
            <span className="visually-hidden">{message.text}</span>
            <span aria-hidden="true">
              {parts.before}
              {parts.highlight ? <b className={styles.ask}>{parts.highlight}</b> : null}
              {parts.after}
              <span className={styles.caret} />
            </span>
          </div>
          <div className={styles.actions}>
            <ButtonLink href={mailtoHref(PROFILE.contacts.email, `Hi ${FIRST_NAME}`, message.text)}>
              Send by email
            </ButtonLink>
            <ButtonLink href={links.telegram} variant="ghost" target="_blank" rel="noreferrer">
              <span className={styles.long}>Message on </span>Telegram
            </ButtonLink>
            <ButtonLink href={ROUTES.cvPdf} variant="ghost" download>
              <span className={styles.long}>Download </span>CV
            </ButtonLink>
          </div>
          <ul className={styles.links}>
            <li>
              <a href={links.email}>{PROFILE.contacts.email}</a>
            </li>
            <li>
              <a href={links.telegram} target="_blank" rel="noreferrer">
                @{PROFILE.contacts.telegram}
              </a>
            </li>
            <li>
              <a href={links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a href={links.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </li>
          </ul>
          <Label as="p" className={styles.where}>
            Based in {PROFILE.location} · {PROFILE.workFormat} · {PROFILE.languages}
          </Label>
        </div>
      </div>
    </Section>
  )
}
