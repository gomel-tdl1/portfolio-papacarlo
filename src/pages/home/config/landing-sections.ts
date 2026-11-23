import type { ComponentType } from 'react'

import type { SectionPosition } from '@/shared/ui'
import { ContactSection } from '@/widgets/contact-section'
import { ExperienceSection } from '@/widgets/experience-section'
import { ExpertiseSection } from '@/widgets/expertise-section'
import { HeroSection } from '@/widgets/hero-section'
import { HighlightsSection } from '@/widgets/highlights-section'
import { PrinciplesSection } from '@/widgets/principles-section'
import { SideProjectsSection } from '@/widgets/side-projects-section'

/**
 * Landing composition. The order here is the order on the page and drives every
 * "0010 — …" index and "02 / 07" counter — reorder or add a section in one place.
 */
export const LANDING_SECTIONS: readonly ComponentType<SectionPosition>[] = [
  HeroSection,
  ExpertiseSection,
  HighlightsSection,
  PrinciplesSection,
  ExperienceSection,
  SideProjectsSection,
  ContactSection,
]
