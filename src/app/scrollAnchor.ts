// Keeps the reader's place when the layout reflows (Bilingual <-> Hebrew-only toggle, SPEC §6):
// remember the first visible line and its offset, then put that line back at the same offset.

export interface ScrollAnchor {
  id: string;
  offset: number;
}

const anchorsIn = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>('[data-anchor]'));

export function captureAnchor(container: HTMLElement | null): ScrollAnchor | null {
  if (!container) return null;
  const top = container.getBoundingClientRect().top;
  for (const el of anchorsIn(container)) {
    const r = el.getBoundingClientRect();
    if (r.bottom > top + 1) return { id: el.dataset.anchor!, offset: r.top - top };
  }
  return null;
}

export function restoreAnchor(container: HTMLElement | null, anchor: ScrollAnchor | null): void {
  if (!container || !anchor) return;
  const el = anchorsIn(container).find((e) => e.dataset.anchor === anchor.id);
  if (!el) return;
  const delta = el.getBoundingClientRect().top - container.getBoundingClientRect().top - anchor.offset;
  container.scrollTop += delta;
}
