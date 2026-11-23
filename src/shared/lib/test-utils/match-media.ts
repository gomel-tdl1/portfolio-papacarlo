import { vi } from 'vitest'

type Listener = (event: MediaQueryListEvent) => void

/**
 * Installs a controllable `window.matchMedia`. Pass `null` to remove it entirely.
 * Unknown queries never match.
 */
export function mockMatchMedia(initial: Record<string, boolean> | null) {
  if (initial === null) {
    vi.stubGlobal('matchMedia', undefined)
    return { set: () => undefined }
  }

  const state = new Map(Object.entries(initial))
  const listeners = new Map<string, Set<Listener>>()

  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return state.get(query) ?? false
    },
    addEventListener: (_: 'change', listener: Listener) => {
      const set = listeners.get(query) ?? new Set()
      set.add(listener)
      listeners.set(query, set)
    },
    removeEventListener: (_: 'change', listener: Listener) => {
      listeners.get(query)?.delete(listener)
    },
  }))

  return {
    set(query: string, matches: boolean) {
      state.set(query, matches)
      listeners.get(query)?.forEach((listener) => {
        listener({ matches, media: query } as MediaQueryListEvent)
      })
    },
  }
}
