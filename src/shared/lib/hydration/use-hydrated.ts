import { useSyncExternalStore } from 'react'

const subscribe = () => () => undefined

/**
 * False in pre-rendered HTML and during hydration, true afterwards. Lets components start
 * from the no-JS look and switch on motion only once the app is live, without mismatches.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
