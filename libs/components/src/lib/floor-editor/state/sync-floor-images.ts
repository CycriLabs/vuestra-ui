import { effect, Signal, untracked } from '@angular/core';
import { FloorImageResolver, FloorImageUrls } from './floor-image-urls';
import { FloorEditorStore } from './floor-editor-store';

/**
 * Keep the image URLs of an editor or viewer in sync with its resolver input
 * and the images of the plan. Call in an injection context.
 */
export function syncFloorImages(
  store: FloorEditorStore,
  images: FloorImageUrls,
  resolver: Signal<FloorImageResolver | null | undefined>
): void {
  effect(() => {
    const current = resolver() ?? null;
    untracked(() => images.setResolver(current));
  });
  effect(() => {
    images.resolver();
    const refs = store
      .plan()
      .floors.map(f => f.image)
      .filter((ref): ref is string => !!ref);
    untracked(() => images.request(refs));
  });
}
