import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L6 — side projects accordion + tools marquee. */
export function SideProjectsSection(position: SectionPosition) {
  return (
    <Section
      id={ANCHORS.sideProjects}
      {...position}
      label="Built for fun"
      title="What I build on weekends."
      aside={
        <p>
          Nobody asked me to build these. I use them every day — that’s usually how the best tools
          start.
        </p>
      }
    />
  )
}
