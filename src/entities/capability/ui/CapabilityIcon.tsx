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
  data: (
    <>
      <circle cx="10" cy="14" r="4" />
      <circle cx="10" cy="32" r="4" />
      <circle cx="10" cy="50" r="4" />
      <path d="M14 14c14 0 14 18 24 18M14 32h24M14 50c14 0 14-18 24-18" />
      <rect x="38" y="22" width="20" height="20" />
    </>
  ),
  payments: (
    <>
      <rect x="6" y="16" width="52" height="34" />
      <path d="M6 26h52M14 40h14M40 40h10" />
    </>
  ),
  integrations: (
    <>
      <rect x="4" y="20" width="22" height="24" />
      <rect x="38" y="20" width="22" height="24" />
      <path d="M26 32h12M30 27v10M34 27v10" />
    </>
  ),
  security: (
    <>
      <path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z" />
      <path d="M23 32l6 6 12-12" />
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
