import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L2 — expertise slider. */
export function ExpertiseSection(position: SectionPosition) {
  return (
    <Section
      id={ANCHORS.expertise}
      {...position}
      label="What I do"
      title="What I can do for your team."
      aside={
        <p>
          One person who can take a feature from the first sketch to the moment it runs for real
          users.
        </p>
      }
    />
  )
}
