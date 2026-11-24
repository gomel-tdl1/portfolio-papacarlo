import { MEDIA } from '@/shared/lib/media'

/** Marks a screen-sized unit that dissolves and assembles as a whole (a slide, a page). */
export const ASSEMBLE_ATTR = 'data-assemble'
/** Spread onto an element to make it a unit: `<section {...ASSEMBLE_PROPS}>`. */
export const ASSEMBLE_PROPS = { [ASSEMBLE_ATTR]: '' } as const
/** Class the boot script puts on <html> to hide units until JS takes over. See global.css. */
export const ASSEMBLE_PENDING_CLASS = 'assemble-pending'
/** If the app never starts (script error), the page is shown anyway after this long. */
export const ASSEMBLE_FAILSAFE_MS = 6000

const FAILSAFE_GLOBAL = '__assembleFailsafe'

type FailsafeWindow = Window & { [FAILSAFE_GLOBAL]?: number }

/** Called once the app has taken over hiding the page, so the failsafe does not reveal it. */
export function cancelBootFailsafe(): void {
  const w = window as FailsafeWindow
  if (w[FAILSAFE_GLOBAL] !== undefined) clearTimeout(w[FAILSAFE_GLOBAL])
  document.documentElement.classList.remove(ASSEMBLE_PENDING_CLASS)
}

/**
 * Inline <head> script. Runs before first paint and hides the pre-rendered page, which is
 * about to assemble, so the visitor never sees a flash of finished content. Without JS the
 * script does not run and the page is simply visible.
 */
export const ASSEMBLE_BOOT_SCRIPT = `(function(){try{
var d=document.documentElement;
if(matchMedia(${JSON.stringify(MEDIA.reducedMotion)}).matches)return;
d.classList.add(${JSON.stringify(ASSEMBLE_PENDING_CLASS)});
window.${FAILSAFE_GLOBAL}=setTimeout(function(){d.classList.remove(${JSON.stringify(ASSEMBLE_PENDING_CLASS)})},${String(ASSEMBLE_FAILSAFE_MS)});
}catch(e){}})();`
