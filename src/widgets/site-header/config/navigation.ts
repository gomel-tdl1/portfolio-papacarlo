import { anchorHref, ANCHORS, ROUTES } from '@/shared/config'

export interface NavItem {
  label: string
  href: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'work', href: anchorHref(ANCHORS.highlights) },
  { label: 'expertise', href: anchorHref(ANCHORS.expertise) },
  { label: 'experience', href: anchorHref(ANCHORS.experience) },
  { label: 'cv', href: ROUTES.cv },
  { label: 'contact', href: anchorHref(ANCHORS.contact) },
]
