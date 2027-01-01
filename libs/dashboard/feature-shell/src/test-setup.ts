import '@analogjs/vitest-angular/setup-snapshots';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import '@angular/compiler';

setupTestBed();

// jsdom does not implement matchMedia, which the TanStack Query devtools
// (enabled by provideHttp) rely on
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }) as MediaQueryList;

// jsdom does not implement ResizeObserver, which gridstack relies on
window.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};

// jsdom does not implement IntersectionObserver, with which gridstack creates
// the items once they are visible; here, all of them are
window.IntersectionObserver ??= class {
  constructor(private readonly callback: IntersectionObserverCallback) {}
  readonly root = null;
  readonly rootMargin = '';
  readonly scrollMargin = '';
  readonly thresholds = [];
  observe = (target: Element) =>
    this.callback(
      [{ isIntersecting: true, target } as IntersectionObserverEntry],
      this
    );
  unobserve = () => undefined;
  disconnect = () => undefined;
  takeRecords = () => [];
};
