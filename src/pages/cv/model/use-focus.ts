import { useSearchParams } from 'react-router'

import type { ResumeFocus } from '@/entities/resume'
import { RESUME } from '@/entities/resume'
import { firstItem } from '@/shared/lib/content'
import { useHydrated } from '@/shared/lib/hydration'

const DEFAULT_FOCUS = firstItem(RESUME.focuses, 'cv.yaml')
const PARAM = 'focus'

/**
 * The CV focus lives in the URL (?focus=backend), so a tailored CV can be shared as a link.
 * The page is pre-rendered with the default focus, so the URL is applied after hydration.
 */
export function useResumeFocus(): [ResumeFocus, (id: string) => void, boolean] {
  const [params, setParams] = useSearchParams()
  const hydrated = useHydrated()
  const requested = hydrated ? params.get(PARAM) : null
  const focus = RESUME.focuses.find((f) => f.id === requested) ?? DEFAULT_FOCUS

  const select = (id: string) => {
    setParams(
      (current) => {
        const nextParams = new URLSearchParams(current)
        if (id === DEFAULT_FOCUS.id) nextParams.delete(PARAM)
        else nextParams.set(PARAM, id)
        return nextParams
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return [focus, select, focus.id === DEFAULT_FOCUS.id]
}
