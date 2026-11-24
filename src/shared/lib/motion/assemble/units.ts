import { HIDDEN_CLIP } from './overlay'
import { ASSEMBLE_ATTR } from './session'

/** Every screen-sized unit that transitions as a whole (`[data-assemble]`) inside `root`. */
export const assembleUnits = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>(`[${ASSEMBLE_ATTR}]`))

/** Units the visitor can currently see: rendered, not hidden, and overlapping the viewport. */
export function visibleUnits(root: ParentNode): HTMLElement[] {
  return assembleUnits(root).filter((unit) => {
    if (unit.closest('[inert]') || getComputedStyle(unit).visibility === 'hidden') return false
    const box = unit.getBoundingClientRect()
    return box.bottom > 0 && box.top < window.innerHeight && box.height > 0
  })
}

export const hideUnits = (units: readonly HTMLElement[]) => {
  for (const unit of units) unit.style.clipPath = HIDDEN_CLIP
}

export const revealUnits = (units: readonly HTMLElement[]) => {
  for (const unit of units) unit.style.clipPath = ''
}
