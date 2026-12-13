import '@testing-library/jest-dom/vitest'

// jsdom has no layout, but the popover library asks for these.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
