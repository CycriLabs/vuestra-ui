import { linkedSignal, signal } from '@angular/core';
import { CanvasDocument, CanvasItem, CanvasViewport } from './canvas-types';

/** Object URLs of image items, resolved once per asset. */
export class CanvasImageCache {
  readonly urls = signal<Record<string, string>>({});
  private readonly pending = new Set<string>();

  load(items: CanvasItem[], resolve: (assetId: string) => Promise<string>) {
    for (const item of items) {
      if (item.type !== 'image') {
        continue;
      }
      const assetId = item.assetId;
      if (this.urls()[assetId] || this.pending.has(assetId)) {
        continue;
      }
      this.pending.add(assetId);
      resolve(assetId)
        .then(url => this.urls.update(urls => ({ ...urls, [assetId]: url })))
        .catch(() => this.pending.delete(assetId));
    }
  }
}

/**
 * The local viewport follows the body's viewport, except when the parent
 * merely echoes a viewport that is already known (e.g. one the canvas emitted
 * itself), so continued panning doesn't jump back.
 */
export function viewportState(
  body: () => CanvasDocument,
  lastEmitted: () => CanvasViewport | null
) {
  return linkedSignal<CanvasViewport, CanvasViewport>({
    source: () => body().viewport,
    computation: (source, previous) => {
      const emitted = lastEmitted();
      if (
        previous &&
        (sameViewport(source, previous.source) ||
          (emitted && sameViewport(source, emitted)))
      ) {
        return previous.value;
      }
      return source;
    },
  });
}

function sameViewport(a: CanvasViewport, b: CanvasViewport): boolean {
  return a.x === b.x && a.y === b.y && a.zoom === b.zoom;
}

export function droppedFiles(event: DragEvent): File[] {
  return Array.from(event.dataTransfer?.files ?? []);
}

export function pastedImages(event: ClipboardEvent): File[] {
  return Array.from(event.clipboardData?.files ?? []).filter(file =>
    file.type.startsWith('image/')
  );
}
