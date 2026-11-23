import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L3 — project list + case preview. */
export function HighlightsSection(position: SectionPosition) {
  return (
    <Section
      id={ANCHORS.highlights}
      {...position}
      label="Highlights"
      title="Highlights."
      aside={
        <p>
          Five projects out of many. Most client work is under NDA — happy to walk you through more
          on a call.
        </p>
      }
    />
  )
}
