import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L4 — decision principles grid. */
export function PrinciplesSection(position: SectionPosition) {
  return (
    <Section
      id={ANCHORS.principles}
      {...position}
      label="How I work"
      title="How I make decisions."
    />
  )
}
