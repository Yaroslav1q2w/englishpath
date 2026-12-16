import '@testing-library/jest-dom/vitest'

// jsdom has no layout, but the popover library asks for these.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom has no scrolling: the lesson scrolls to the top on every page, and its
// outline scrolls to the current page.
window.scrollTo = () => {}
Element.prototype.scrollIntoView = () => {}
