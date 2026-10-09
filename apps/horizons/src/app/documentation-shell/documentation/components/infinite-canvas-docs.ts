import { Component, computed, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import {
  CanvasChange,
  CanvasDocument,
  CanvasFileDrop,
  canvasToSvg,
  CanvasViewport,
  InfiniteCanvas,
} from '@eam-js/components/canvas';
import { History } from '@eam-js/components/history';
import { createId, InkTool, InkToolbar } from '@eam-js/components/ink';
import { DemoComponents } from '../../../../components/demo-components';

const TOOLS: InkTool[] = [
  'select',
  'hand',
  'text',
  'pen',
  'highlighter',
  'eraser',
];

const LINKS: Record<string, string> = {
  'docs:ink': 'Ink components',
  'docs:pdf-annotator': 'PDF Annotator',
};

function demoDocument(): CanvasDocument {
  return {
    viewport: { x: 40, y: 40, zoom: 1 },
    items: [
      {
        id: createId(),
        type: 'text',
        x: 0,
        y: 0,
        w: 220,
        h: 90,
        text: 'Double-click empty space to add a card.',
        color: 'yellow',
        fontSize: 16,
      },
      {
        id: createId(),
        type: 'text',
        x: 260,
        y: 30,
        w: 200,
        h: 70,
        text: 'Drag, resize, color and group cards.',
        color: 'blue',
        fontSize: 16,
      },
      {
        id: createId(),
        type: 'link',
        x: 0,
        y: 140,
        w: 220,
        h: 56,
        ref: 'docs:ink',
      },
      {
        id: createId(),
        type: 'link',
        x: 260,
        y: 140,
        w: 220,
        h: 56,
        ref: 'docs:pdf-annotator',
      },
    ],
    strokes: [],
  };
}

@Component({
  imports: [Button, DemoComponents, InfiniteCanvas, InkToolbar],
  template: `
    <demo-container>
      <demo-title>Infinite Canvas Component</demo-title>
      <demo-description>
        <code>infinite-canvas</code> is a pannable, zoomable whiteboard with
        text cards, images, link cards and handwriting. The parent owns the
        document: every edit is emitted via <code>canvasChange</code>, so undo,
        persistence and asset storage stay with the consuming feature.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        @defer (on idle) {
          <div class="relative h-120 overflow-hidden rounded-lg border">
            <infinite-canvas
              class="absolute inset-0"
              [body]="document()"
              [linkTitle]="linkTitle"
              [resolveAsset]="resolveAsset"
              [(tool)]="tool"
              (canvasChange)="onChange($event)"
              (dropFiles)="addImages($event)"
              (openLink)="openedLink.set($event)"
              (pasteImage)="addImages($event)"
              (viewportChange)="onViewport($event)"
            />
            <div
              class="bg-background/95 absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full border px-2 py-1 shadow-sm"
            >
              <ink-toolbar
                [canRedo]="history.canRedo()"
                [canUndo]="history.canUndo()"
                [tools]="tools"
                [(tool)]="tool"
                (redo)="redo()"
                (undo)="undo()"
              />
            </div>
          </div>
        } @placeholder {
          <div class="h-120 rounded-lg border"></div>
        }
        <div class="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span>
            {{ document().items.length }} item(s),
            {{ document().strokes.length }} stroke(s)
          </span>
          @if (openedLink(); as link) {
            <span
              >Opened link: <code>{{ link }}</code></span
            >
          }
          <span class="grow"></span>
          <button
            eamxButton
            size="sm"
            type="button"
            variant="outline"
            (click)="exportSvg()"
          >
            Export SVG
          </button>
        </div>
        <ul class="text-on-muted mt-3 list-inside list-disc space-y-1 text-sm">
          <li>
            Drop or paste images onto the canvas (kept in memory on this page).
          </li>
          <li>
            Pan with the hand tool, <kbd>Space</kbd> + drag or the wheel; zoom
            with <kbd>Ctrl</kbd> + wheel, <kbd>+</kbd>/<kbd>-</kbd>,
            <kbd>0</kbd> (100 %) and <kbd>Shift</kbd> + <kbd>1</kbd> (fit).
          </li>
          <li>
            <kbd>Delete</kbd> removes, <kbd>Ctrl</kbd> + <kbd>D</kbd>
            duplicates, arrow keys nudge the selection;
            <kbd>Enter</kbd> edits a text card or opens a link card.
          </li>
        </ul>
      </demo-section>

      @if (svg(); as svg) {
        <demo-section id="export" title="SVG Export">
          <p class="mb-3 text-sm">
            <code>canvasToSvg(document, options)</code> renders the content
            (cards, images and strokes, without the viewport) to a standalone
            SVG.
          </p>
          <img
            alt="Exported canvas"
            class="max-h-80 rounded-lg border bg-white"
            [src]="svg"
          />
        </demo-section>
      }

      <api-docs>
        <ul>
          <li>
            <code>body</code>: CanvasDocument - Viewport, items and strokes
            (required)
          </li>
          <li><code>[(tool)]</code>: InkTool - Active tool</li>
          <li>
            <code>resolveAsset</code>: (assetId) =&gt; Promise&lt;string&gt; -
            URL of an image item's asset
          </li>
          <li>
            <code>linkTitle</code>: (ref) =&gt; string - Title of a link item
          </li>
          <li>
            <code>linkIcon</code>: string - Material icon of link items (default
            'link')
          </li>
          <li>
            <code>(canvasChange)</code>: CanvasChange - New body;
            <code>group</code> is set for continuous edits that form one undo
            step
          </li>
          <li>
            <code>(viewportChange)</code>: CanvasViewport - Debounced pan/zoom
          </li>
          <li><code>(openLink)</code>: string - Reference of an opened link</li>
          <li>
            <code>(dropFiles)</code>, <code>(pasteImage)</code>: CanvasFileDrop
            - Files with their world position
          </li>
          <li>
            Also exported: <code>canvasToSvg</code>, <code>canvasText</code>,
            <code>contentBounds</code> and the <code>Canvas*</code> types
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class InfiniteCanvasDocs {
  protected readonly tools = TOOLS;
  protected readonly tool = signal<InkTool>('select');
  protected readonly document = signal<CanvasDocument>(demoDocument());
  protected readonly openedLink = signal<string | null>(null);
  protected readonly history = new History<CanvasDocument>();
  private readonly svgSource = signal<string | null>(null);
  private readonly assets = new Map<string, string>();

  protected readonly svg = computed(() => {
    const svg = this.svgSource();
    return svg
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
      : null;
  });

  protected readonly linkTitle = (ref: string) => LINKS[ref] ?? ref;
  protected readonly resolveAsset = (assetId: string) =>
    Promise.resolve(this.assets.get(assetId) ?? '');

  protected onChange({ body, group }: CanvasChange) {
    this.history.record(this.document(), group);
    this.document.set(body);
  }

  protected onViewport(viewport: CanvasViewport) {
    this.document.update(document => ({ ...document, viewport }));
  }

  protected undo() {
    const previous = this.history.undo(this.document());
    if (previous) {
      this.document.set(previous);
    }
  }

  protected redo() {
    const next = this.history.redo(this.document());
    if (next) {
      this.document.set(next);
    }
  }

  protected async addImages({ files, x, y }: CanvasFileDrop) {
    const images = files.filter(file => file.type.startsWith('image/'));
    const items = await Promise.all(
      images.map(async (file, i) => {
        const assetId = createId();
        const url = URL.createObjectURL(file);
        this.assets.set(assetId, url);
        const { width, height } = await imageSize(url);
        const scale = Math.min(1, 320 / Math.max(width, height));
        return {
          id: createId(),
          type: 'image' as const,
          assetId,
          x: x + i * 24,
          y: y + i * 24,
          w: Math.round(width * scale),
          h: Math.round(height * scale),
        };
      })
    );
    if (items.length) {
      const document = this.document();
      this.onChange({
        body: { ...document, items: [...document.items, ...items] },
      });
    }
  }

  protected async exportSvg() {
    this.svgSource.set(
      await canvasToSvg(this.document(), {
        linkTitle: this.linkTitle,
        resolveAsset: this.resolveAsset,
      })
    );
  }
}

function imageSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve({ width: 240, height: 160 });
    image.src = url;
  });
}
