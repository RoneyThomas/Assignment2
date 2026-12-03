import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom doesn't implement scrolling
Element.prototype.scrollIntoView = vi.fn()

afterEach(() => {
  vi.restoreAllMocks()
  cleanup()
  sessionStorage.clear()
})
