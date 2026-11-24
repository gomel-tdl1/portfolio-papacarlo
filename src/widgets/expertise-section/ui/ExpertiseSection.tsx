import { useRef } from 'react'

import { CAPABILITIES, CapabilityIcon } from '@/entities/capability'
import { ANCHORS } from '@/shared/config'
import { useScrollCarousel } from '@/shared/lib/carousel'
import { HairlineDraw } from '@/shared/lib/motion'
import type { SectionPosition } from '@/shared/ui'
import { Button, Hairline, Label, Section } from '@/shared/ui'

import styles from './ExpertiseSection.module.css'

/** Design: frame L2 · What I do (slider). Cards come from content/capabilities.yaml. */
export function ExpertiseSection(position: SectionPosition) {
  const trackRef = useRef<HTMLUListElement>(null)
  const { first, visible, atStart, atEnd, prev, next } = useScrollCarousel(trackRef)

  return (
    <Section
      id={ANCHORS.expertise}
      {...position}
      label="What I do"
      title="What I can do for your team."
      intro="One person who can take a feature from the first sketch to the moment it runs for real users."
      aside={
        <div className={styles.controls}>
          <Button variant="icon" onClick={prev} disabled={atStart} aria-label="Previous card">
            ←
          </Button>
          <Button variant="icon" onClick={next} disabled={atEnd} aria-label="Next card">
            →
          </Button>
        </div>
      }
      footer={
        <div className={styles.progress}>
          <div className={styles.dots} aria-hidden="true">
            {CAPABILITIES.map((capability, i) => (
              <i
                key={capability.title}
                className={styles.dot}
                data-on={i >= first && i < first + visible ? '' : undefined}
              />
            ))}
          </div>
          <Label className={styles.hint}>Swipe or use arrows · more added over time</Label>
        </div>
      }
    >
      {/* A scrollable region must be focusable so keyboard users can scroll it with arrows. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <ul ref={trackRef} className={styles.track} aria-label="What I can do" tabIndex={0}>
        {CAPABILITIES.map((capability) => (
          <li key={capability.title} className={styles.card}>
            <HairlineDraw className={styles.icon}>
              <CapabilityIcon name={capability.icon} />
            </HairlineDraw>
            <h3 className={styles.cardTitle}>{capability.title}</h3>
            <p className={styles.cardText}>{capability.text}</p>
            <p className={styles.you}>
              <Hairline />
              <Label className={styles.youLabel}>What you get</Label>
              {capability.whatYouGet}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
