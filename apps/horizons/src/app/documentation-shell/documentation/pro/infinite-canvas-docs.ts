import { Component, computed, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  CanvasChange,
  CanvasDocument,
  VpCanvasEditor,
  CanvasFileDrop,
  canvasToSvg,
  CanvasViewport,
} from '@vuestra/pro/canvas';
import { History } from '@vuestra/components/history';
import { Icon } from '@vuestra/components/icon';
import { createId } from '@vuestra/pro/ink';
import { MenuImports } from '@vuestra/components/menu';
import { Tooltip } from '@vuestra/components/tooltip';
import { DemoComponents } from '../../../../components/demo-components';
import { demoDocument, imageSize, LINKS } from './infinite-canvas-demo-data';

@Component({
  imports: [Button, VpCanvasEditor, DemoComponents, Icon, MenuImports, Tooltip],
  template: `
    <demo-container>
      <demo-title>Infinite Canvas Component</demo-title>
      <demo-description>
        <code>vp-infinite-canvas</code> is a pannable, zoomable whiteboard with
        text cards, images, link cards and handwriting.
        <code>vp-canvas-editor</code> combines it with the ink toolbar;
        projected content is added to the toolbar. The parent owns the document:
        every edit is emitted via <code>canvasChange</code>, so undo,
        persistence and asset storage stay with the consuming feature.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        @defer (on idle) {
          <vp-canvas-editor
            #editor
            class="h-120 rounded-lg border"
            [body]="document()"
            [canRedo]="history.canRedo()"
            [canUndo]="history.canUndo()"
            [linkTitle]="linkTitle"
            [resolveAsset]="resolveAsset"
            [toolbar]="toolbar()"
            (canvasChange)="onChange($event)"
            (dropFiles)="addImages($event)"
            (openLink)="openedLink.set($event)"
            (pasteImage)="addImages($event)"
            (redo)="redo()"
            (undo)="undo()"
            (viewportChange)="onViewport($event)"
          >
            <span class="bg-border mx-1 h-5 w-px"></span>
            <button
              aria-label="Add link"
              size="icon-s"
              variant="none"
              vxButton
              vxTooltip="Add link"
              [vxMenuTrigger]="linkMenu"
            >
              <vx-icon size="s">add_link</vx-icon>
            </button>
            <vx-menu
              #linkMenu="ngMenu"
              (itemSelected)="addLink(editor, $event)"
            >
              @for (link of links; track link.ref) {
                <div vxMenuItem [value]="link.ref">
                  <vx-icon size="s">link</vx-icon>
                  {{ link.title }}
                </div>
              }
            </vx-menu>
          </vp-canvas-editor>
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
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="toolbar.set(!toolbar())"
          >
            {{ toolbar() ? 'Hide' : 'Show' }} toolbar
          </button>
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="exportSvg()"
          >
            Export SVG
          </button>
        </div>
        <ul
          class="text-muted-foreground mt-3 list-inside list-disc space-y-1 text-sm"
        >
          <li>
            Add link cards from the toolbar: the host offers the targets and
            calls <code>insert()</code>, which places them at the visible
            center.
          </li>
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
        <h4>vp-canvas-editor</h4>
        <ul>
          <li>
            All inputs and outputs of <code>vp-infinite-canvas</code> below,
            plus:
          </li>
          <li>
            <code>toolbar</code>: boolean - Shows the toolbar (default true)
          </li>
          <li>
            <code>tools</code>: InkTool[] - Offered tools (default all);
            <code>shortcuts</code>: boolean - Number key shortcuts
          </li>
          <li>
            <code>history</code>, <code>canUndo</code>, <code>canRedo</code>:
            boolean - Undo/redo buttons; <code>(undo)</code>,
            <code>(redo)</code>
          </li>
          <li>Projected content is appended to the toolbar.</li>
        </ul>
        <h4>vp-infinite-canvas</h4>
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
            Methods: <code>insert(items)</code> adds items without id and
            position at the visible center and selects them;
            <code>center()</code> returns the visible center in world
            coordinates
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
  protected readonly links = Object.entries(LINKS).map(([ref, title]) => ({
    ref,
    title,
  }));
  protected readonly toolbar = signal(true);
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

  protected addLink(editor: VpCanvasEditor, ref: string) {
    editor.insert([{ type: 'link', ref, w: 220, h: 56 }]);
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
