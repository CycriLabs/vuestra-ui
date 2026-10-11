import { Component, input, model, output, viewChild } from '@angular/core';
import { InkTool } from '../ink/ink-preferences';
import { InkToolbar } from '../ink/ink-toolbar';
import { CanvasDocument, CanvasNewItem, CanvasViewport } from './canvas-types';
import { Point } from './canvas-geometry';
import {
  CanvasChange,
  CanvasFileDrop,
  InfiniteCanvas,
} from './infinite-canvas';

const ALL_TOOLS: InkTool[] = [
  'select',
  'hand',
  'text',
  'pen',
  'highlighter',
  'eraser',
];

/**
 * Infinite canvas with the ink toolbar floating on top. Projected content is
 * appended to the toolbar, e.g. host actions to insert images or link cards.
 * Like {@link InfiniteCanvas}, the host owns the document and its undo history.
 */
@Component({
  selector: 'vx-canvas-editor',
  imports: [InfiniteCanvas, InkToolbar],
  template: `
    <div class="relative h-full w-full">
      <vx-infinite-canvas
        class="absolute inset-0"
        [body]="body()"
        [linkIcon]="linkIcon()"
        [linkTitle]="linkTitle()"
        [resolveAsset]="resolveAsset()"
        [(tool)]="tool"
        (canvasChange)="canvasChange.emit($event)"
        (dropFiles)="dropFiles.emit($event)"
        (openLink)="openLink.emit($event)"
        (pasteImage)="pasteImage.emit($event)"
        (viewportChange)="viewportChange.emit($event)"
      />
      @if (toolbar()) {
        <div
          class="bg-background/95 absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-lg border p-1 shadow-sm backdrop-blur"
        >
          <vx-ink-toolbar
            [canRedo]="canRedo()"
            [canUndo]="canUndo()"
            [shortcuts]="shortcuts()"
            [showHistory]="history()"
            [tools]="tools()"
            [(tool)]="tool"
            (redo)="redo.emit()"
            (undo)="undo.emit()"
          />
          <ng-content />
        </div>
      }
    </div>
  `,
  host: { class: 'block overflow-hidden' },
})
export class CanvasEditor {
  readonly body = input.required<CanvasDocument>();
  readonly tool = model<InkTool>('select');
  /** Shows the floating toolbar. */
  readonly toolbar = input(true);
  /** Tools offered in the toolbar; number keys select them in this order. */
  readonly tools = input<InkTool[]>(ALL_TOOLS);
  /** Tool shortcuts, see {@link InkToolbar.shortcuts}. */
  readonly shortcuts = input(true);
  /** Shows undo/redo in the toolbar. */
  readonly history = input(true);
  readonly canUndo = input(false);
  readonly canRedo = input(false);
  readonly resolveAsset = input<(assetId: string) => Promise<string>>();
  readonly linkTitle = input<(ref: string) => string>();
  readonly linkIcon = input('link');

  readonly canvasChange = output<CanvasChange>();
  readonly viewportChange = output<CanvasViewport>();
  readonly openLink = output<string>();
  readonly dropFiles = output<CanvasFileDrop>();
  readonly pasteImage = output<CanvasFileDrop>();
  readonly undo = output<void>();
  readonly redo = output<void>();

  private readonly canvas = viewChild.required(InfiniteCanvas);

  /** See {@link InfiniteCanvas.center}. */
  center(): Point {
    return this.canvas().center();
  }

  /** See {@link InfiniteCanvas.insert}. */
  insert(items: CanvasNewItem[]): string[] {
    return this.canvas().insert(items);
  }
}
