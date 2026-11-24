/**
 * One screen transition at a time. Page flips and route changes both go through here,
 * so a flip can't start while a page is still dissolving or assembling.
 */
let busy = false

export const isMotionBusy = () => busy

export async function withMotion(task: () => Promise<void>): Promise<void> {
  if (busy) return
  busy = true
  try {
    await task()
  } finally {
    busy = false
  }
}
