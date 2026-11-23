import { useState } from 'react'

import { RESUME, skillsFor } from '@/entities/resume'
import { contactLinks, PROFILE, ROUTES } from '@/shared/config'
import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { Container, Label } from '@/shared/ui'

import { useResumeFocus } from '../model/use-focus'
import styles from './CvPage.module.css'

const hostAndPath = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '')

/** Design: Doop canvas, page "02", frame P2 · /cv. Plain text, ATS-friendly, printable. */
export function CvPage() {
  const [focus, setFocus] = useResumeFocus()
  const [copied, setCopied] = useState(false)
  const links = contactLinks(PROFILE.contacts)

  const copyLink = () => {
    void navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
      }, 2000)
    })
  }

  return (
    <Container className={styles.layout} {...ASSEMBLE_PROPS}>
      <article>
        <h1 className={styles.name}>{PROFILE.name}</h1>
        <p className={styles.headline}>{focus.headline}</p>
        <p className={`${styles.mono} ${styles.contacts}`}>
          {PROFILE.location}, Poland · {PROFILE.workFormat} ·{' '}
          <a href={links.email}>{PROFILE.contacts.email}</a> ·{' '}
          <a href={links.telegram}>t.me/{PROFILE.contacts.telegram}</a>
          <br />
          <a href={links.linkedin}>{hostAndPath(links.linkedin)}</a> ·{' '}
          <a href={links.github}>{hostAndPath(links.github)}</a>
        </p>

        <h2 className={styles.heading}>Summary</h2>
        <p className={styles.text}>{focus.summary}</p>

        <h2 className={styles.heading}>Experience</h2>
        {RESUME.experience.map((job) => (
          <section key={job.period} aria-label={`${job.role}, ${job.company}`}>
            <div className={styles.role}>
              <h3 className={styles.roleTitle}>{job.role}</h3>
              <span className={styles.mono}>{job.period}</span>
            </div>
            <p className={`${styles.mono} ${styles.company}`}>
              {job.company} · {job.about}
            </p>
            <ul className={styles.points}>
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}

        <h2 className={styles.heading}>Projects</h2>
        <ul className={styles.projects}>
          {RESUME.projects.map((project) => (
            <li key={project.name}>
              → <b>{project.name}</b> <span>— {project.text}</span>
            </li>
          ))}
        </ul>

        <h2 className={styles.heading}>Skills</h2>
        <dl>
          {skillsFor(focus).map((skill) => (
            <div key={skill.group} className={styles.skill}>
              <dt>{skill.group}</dt>
              <dd>{skill.items}</dd>
            </div>
          ))}
        </dl>

        <h2 className={styles.heading}>Education</h2>
        <p className={styles.text}>{RESUME.education}</p>
        <h2 className={styles.heading}>Languages</h2>
        <p className={styles.text}>{RESUME.languages}</p>
      </article>

      <aside className={styles.aside} aria-label="CV options">
        <Label as="p" className={styles.asideLabel}>
          Focus
        </Label>
        {RESUME.focuses.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.tab}
            aria-pressed={item.id === focus.id}
            onClick={() => {
              setFocus(item.id)
            }}
          >
            {item.id === focus.id ? '● ' : ''}
            {item.label}
          </button>
        ))}
        <Label as="p" className={styles.asideLabel}>
          Export
        </Label>
        <a className={styles.tab} href={ROUTES.cvPdf} download data-primary="">
          ↓ Download PDF
        </a>
        <button
          type="button"
          className={styles.tab}
          onClick={() => {
            window.print()
          }}
        >
          ⎙ Print
        </button>
        <button type="button" className={styles.tab} onClick={copyLink} aria-live="polite">
          {copied ? '✓ Link copied' : '⧉ Copy link'}
        </button>
        <Label as="p" className={styles.updated}>
          last updated
          <br />
          {RESUME.updated}
        </Label>
      </aside>
    </Container>
  )
}
