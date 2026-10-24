import { DestroyRef, inject, Injectable, signal } from '@angular/core';

/**
 * Turns an image reference of a floor (`Floor.image`, e.g. `attachment:<id>`)
 * into a URL the canvas can draw, e.g. an object URL of an authenticated
 * download. `<image href>` cannot send a bearer token itself.
 */
export type FloorImageResolver = (ref: string) => Promise<string>;

/** Stores an image and returns the reference to keep in `Floor.image`. */
export type FloorImageUpload = (file: File) => Promise<string>;

/**
 * Resolved floor image URLs of one editor or viewer. Without a resolver,
 * references are drawn as they are (plain URLs). Each reference is resolved
 * once; object URLs are revoked when the editor or viewer is destroyed.
 */
@Injectable()
export class FloorImageUrls {
  private readonly resolverState = signal<FloorImageResolver | null>(null);
  readonly resolver = this.resolverState.asReadonly();

  private readonly resolved = signal<ReadonlyMap<string, string>>(new Map());
  /** References requested from the current resolver, resolved or not. */
  private requested = new Set<string>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokeAll());
  }

  /** The URL to draw the reference with; undefined while it resolves or if it failed. */
  url(ref: string | null | undefined): string | undefined {
    if (!ref) return undefined;
    if (!this.resolver()) return ref;
    return this.resolved().get(ref);
  }

  /** Resolve references not requested yet. Call outside of reactive contexts. */
  request(refs: Iterable<string>): void {
    const resolver = this.resolver();
    if (!resolver) return;
    for (const ref of refs) {
      if (!ref || this.requested.has(ref)) continue;
      this.requested.add(ref);
      resolver(ref).then(
        url => {
          // a replaced resolver must not receive results of the previous one
          if (this.resolver() !== resolver) return revoke(url);
          this.resolved.update(map => new Map(map).set(ref, url));
        },
        () => undefined
      );
    }
  }

  /** Replace the resolver; URLs of the previous one are revoked. */
  setResolver(resolver: FloorImageResolver | null): void {
    if (resolver === this.resolver()) return;
    this.revokeAll();
    this.requested = new Set();
    this.resolved.set(new Map());
    this.resolverState.set(resolver);
  }

  private revokeAll(): void {
    this.resolved().forEach(revoke);
  }
}

function revoke(url: string): void {
  if (url.startsWith('blob:')) URL.revokeObjectURL(url);
}
