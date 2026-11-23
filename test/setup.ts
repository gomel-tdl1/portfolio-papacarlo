import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom does not implement scrolling; the router's ScrollRestoration calls it.
vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)

afterEach(() => {
  cleanup()
})
