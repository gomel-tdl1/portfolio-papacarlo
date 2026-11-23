import { useEffect, useState } from 'react'

/**
 * Id of the section that covers the middle of the screen. Updated by an IntersectionObserver
 * watching a thin band across the viewport's centre, so it changes exactly when a snapped
 * page takes over.
 */
export function useActiveSection(ids: readonly string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0])

  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    for (const id of ids) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => {
      observer.disconnect()
    }
  }, [ids])

  return active
}
