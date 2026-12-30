// Shared test setup. Browser APIs that jsdom lacks are stubbed only when a DOM is present.
if (typeof window !== 'undefined') {
  window.matchMedia ??= ((query: string) => ({
    matches: query.includes('min-width: 768px') ? (globalThis as { __desktop?: boolean }).__desktop !== false : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  (globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= function () {};
  Element.prototype.scrollTo ??= function () {};
  window.scrollTo = () => {}; // jsdom has it only as a "not implemented" warning
}
export {};
