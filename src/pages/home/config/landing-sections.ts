import type { ComponentType } from 'react'

import type { Anchor } from '@/shared/config'
import { ANCHORS } from '@/shared/config'
import type { SectionPosition } from '@/shared/ui'
import { ContactSection } from '@/widgets/contact-section'
import { ExperienceSection } from '@/widgets/experience-section'
import { ExpertiseSection } from '@/widgets/expertise-section'
import { HeroSection } from '@/widgets/hero-section'
import { HighlightsSection } from '@/widgets/highlights-section'
import { PrinciplesSection } from '@/widgets/principles-section'
import { SideProjectsSection } from '@/widgets/side-projects-section'

export interface LandingSection {
  /** DOM id of the section, used by the section nav and in-page links. */
  id: Anchor
  /** Short name in the section nav. */
  label: string
  Component: ComponentType<SectionPosition>
}

/**
 * Landing composition. The order here is the order on the page and drives every
 * "0010 — …" index, every "02 / 07" counter and the section nav.
 */
export const LANDING_SECTIONS: readonly LandingSection[] = [
  { id: ANCHORS.hero, label: 'Intro', Component: HeroSection },
  { id: ANCHORS.expertise, label: 'What I do', Component: ExpertiseSection },
  { id: ANCHORS.highlights, label: 'Highlights', Component: HighlightsSection },
  { id: ANCHORS.principles, label: 'How I work', Component: PrinciplesSection },
  { id: ANCHORS.experience, label: 'Experience', Component: ExperienceSection },
  { id: ANCHORS.sideProjects, label: 'Built for fun', Component: SideProjectsSection },
  { id: ANCHORS.contact, label: 'Contact', Component: ContactSection },
]
