import { Blob } from 'node:buffer';
import { DecompressionStream, TextDecoderStream } from 'node:stream/web';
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

// jsdom lacks the streams that unpack the transcripts
Object.assign(globalThis, { Blob, DecompressionStream, TextDecoderStream });
