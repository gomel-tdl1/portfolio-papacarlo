import type { ReactNode, SVGProps } from 'react'

import type { CapabilityIconName } from '../model/schema'

/** Hairline icons from the design, drawn on a 64 × 64 grid. */
const PATHS: Record<CapabilityIconName, ReactNode> = {
  product: (
    <>
      <rect x="4" y="8" width="56" height="44" />
      <path d="M4 18h56M12 28h20M12 36h28M12 44h14M44 28h10v16H44z" />
    </>
  ),
  systems: (
    <>
      <rect x="6" y="8" width="52" height="12" />
      <rect x="6" y="26" width="52" height="12" />
      <rect x="6" y="44" width="52" height="12" />
      <path d="M14 14h10M14 32h18M14 50h14" />
    </>
  ),
  ai: (
    <>
      <circle cx="32" cy="12" r="6" />
      <circle cx="12" cy="48" r="6" />
      <circle cx="52" cy="48" r="6" />
      <circle cx="32" cy="34" r="4" />
      <path d="M32 18v12M29 37L16 45M35 37l13 8" />
    </>
  ),
  blockchain: (
    <>
      <rect x="4" y="24" width="16" height="16" />
      <rect x="24" y="24" width="16" height="16" />
      <rect x="44" y="24" width="16" height="16" />
      <path d="M20 32h4M40 32h4M12 24v-8h40v8" />
    </>
  ),
  team: (
    <>
      <circle cx="32" cy="18" r="8" />
      <circle cx="12" cy="40" r="5" />
      <circle cx="52" cy="40" r="5" />
      <path d="M18 58c0-8 6-14 14-14s14 6 14 14M4 58c0-5 3-9 8-9M60 58c0-5-3-9-8-9" />
    </>
  ),
}

interface CapabilityIconProps extends SVGProps<SVGSVGElement> {
  name: CapabilityIconName
}

export function CapabilityIcon({ name, ...props }: CapabilityIconProps) {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
      {...props}
    >
      {PATHS[name]}
    </svg>
  )
}
