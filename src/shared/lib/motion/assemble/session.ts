import { MEDIA } from '@/shared/lib/media'

/** Marks an element that assembles on its own when it scrolls in (a section, the header…). */
export const ASSEMBLE_ATTR = 'data-assemble'
/** Spread onto an element to make it assemble on its own: `<section {...ASSEMBLE_PROPS}>`. */
export const ASSEMBLE_PROPS = { [ASSEMBLE_ATTR]: '' } as const
/** Class the boot script puts on <html> to hide those elements until JS takes over. See global.css. */
export const ASSEMBLE_PENDING_CLASS = 'assemble-pending'
/** If the app never starts (script error), the page is shown anyway after this long. */
export const ASSEMBLE_FAILSAFE_MS = 6000

const STORAGE_PREFIX = 'assembled:'
const FAILSAFE_GLOBAL = '__assembleFailsafe'

type FailsafeWindow = Window & { [FAILSAFE_GLOBAL]?: number }

/** Whether this page already played the effect in this browser session. */
export function isAssembled(path: string): boolean {
  try {
    return sessionStorage.getItem(STORAGE_PREFIX + path) !== null
  } catch {
    return false
  }
}

export function markAssembled(path: string): void {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + path, '1')
  } catch {
    // Storage blocked (private mode): the effect may simply play again next time.
  }
}

/** Called once the app has taken over hiding the page, so the failsafe does not reveal it. */
export function cancelBootFailsafe(): void {
  const w = window as FailsafeWindow
  if (w[FAILSAFE_GLOBAL] !== undefined) clearTimeout(w[FAILSAFE_GLOBAL])
  document.documentElement.classList.remove(ASSEMBLE_PENDING_CLASS)
}

/**
 * Inline <head> script. Runs before first paint and hides the pre-rendered page if it is
 * about to assemble, so the visitor never sees a flash of finished content. Without JS the
 * script does not run and the page is simply visible.
 */
export const ASSEMBLE_BOOT_SCRIPT = `(function(){try{
var d=document.documentElement;
if(matchMedia(${JSON.stringify(MEDIA.reducedMotion)}).matches)return;
if(sessionStorage.getItem(${JSON.stringify(STORAGE_PREFIX)}+location.pathname)!==null)return;
d.classList.add(${JSON.stringify(ASSEMBLE_PENDING_CLASS)});
window.${FAILSAFE_GLOBAL}=setTimeout(function(){d.classList.remove(${JSON.stringify(ASSEMBLE_PENDING_CLASS)})},${ASSEMBLE_FAILSAFE_MS});
}catch(e){}})();`
