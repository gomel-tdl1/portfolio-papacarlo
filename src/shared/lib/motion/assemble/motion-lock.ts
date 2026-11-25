/**
 * One screen transition at a time. Page flips and route changes both go through here,
 * so a flip can't start while a page is still dissolving or assembling.
 */
let running: Promise<void> | null = null

export const isMotionBusy = () => running !== null

/** Runs a transition, or drops it if another one is already running (e.g. a repeated flip). */
export async function withMotion(task: () => Promise<void>): Promise<void> {
  if (running) return
  const run = task()
  running = run.then(
    () => undefined,
    () => undefined,
  )
  try {
    await run
  } finally {
    running = null
  }
}

/**
 * Runs a transition once the current one has ended. For a screen that must appear: if it
 * were dropped instead, it would stay hidden.
 */
export async function queueMotion(task: () => Promise<void>): Promise<void> {
  while (running) await running
  return withMotion(task)
}
