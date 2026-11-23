import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { Section } from '@/shared/ui'

/** Design: Doop canvas, page "01 · Desktop — landing", frame L7 — needs picker + message composer. */
export function ContactSection(position: SectionPosition) {
  return (
    <Section id={ANCHORS.contact} {...position} label="Why me" title="What does your team need?" />
  )
}
