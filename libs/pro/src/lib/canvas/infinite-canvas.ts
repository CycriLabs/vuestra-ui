import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { InkStroke } from '../ink/ink-types';
import { createId } from '../ink/ink-geometry';
import { InkTool } from '../ink/ink-preferences';
import { VpInkSurface } from '../ink/ink-surface';
import {
  CanvasDocument,
  CanvasItem,
  CanvasItemColor,
  CanvasNewItem,
  CanvasViewport,
} from './canvas-types';
import {
  CanvasImageCache,
  droppedFiles,
  pastedImages,
  viewportState,
} from './canvas-assets';
import { VpCanvasContextBar } from './canvas-context-bar';
import { VpCanvasZoomControls } from './canvas-zoom-controls';
import {
  contentBounds,
  fitViewport,
  Point,
  Rect,
  screenToWorld,
  selectionBounds,
  worldToScreen,
  zoomAround,
} from './canvas-geometry';
import { VpCanvasItemView, CanvasTextEdit } from './canvas-item-view';
import { CanvasKeyboard } from './canvas-keyboard';
import {
  addItem,
  bringToFront,
  sendToBack,
  duplicateIds,
  insertItems,
  removeIds,
  updateItem,
  updateItems,
} from './canvas-operations';
import {
  CanvasPointerController,
  CanvasPointerHost,
  isInkTool,
} from './canvas-pointer';

export interface CanvasChange {
  body: CanvasDocument;
  /** Set for continuous edits (dragging, typing) that belong to one undo step. */
  group?: string;
}

export interface CanvasFileDrop {
  files: File[];
  /** Position in world coordinates. */
  x: number;
  y: number;
}

const GRID = 24;
const VIEWPORT_DEBOUNCE = 300;

/**
 * An infinite canvas with text cards, images, link cards and handwriting.
 * The parent owns the body (and its undo history); every content edit is
 * emitted via `change`, pan/zoom via `viewportChange`.
 */
@Component({
  selector: 'vp-infinite-canvas',
  imports: [
    TranslocoDirective,
    VpInkSurface,
    VpCanvasItemView,
    VpCanvasContextBar,
    VpCanvasZoomControls,
  ],
  templateUrl: './infinite-canvas.html',
  host: {
    class:
      'bg-background relative block h-full w-full overflow-hidden outline-none',
    tabindex: '0',
    role: 'application',
    '[class.cursor-grab]': 'grabbing() === "ready"',
    '[class.cursor-grabbing]': 'grabbing() === "active"',
    '[class.cursor-text]': 'tool() === "text"',
    '[style.touch-action]': '"none"',
    '(pointerdown)': 'pointer.down($event)',
    '(pointermove)': 'pointer.move($event)',
    '(pointerup)': 'pointer.up($event)',
    '(pointercancel)': 'pointer.up($event)',
    '(wheel)': 'pointer.wheel($event)',
    '(dblclick)': 'onDoubleClick($event)',
    '(keydown)': 'keyboard.down($event)',
    '(keyup)': 'keyboard.up($event)',
    '(blur)': 'spaceHeld.set(false)',
    '(dragover)': 'onDragOver($event)',
    '(drop)': 'onDrop($event)',
    '(paste)': 'onPaste($event)',
  },
})
export class VpInfiniteCanvas implements CanvasPointerHost {
  readonly body = input.required<CanvasDocument>();
  readonly tool = model<InkTool>('select');
  readonly resolveAsset = input<(assetId: string) => Promise<string>>();
  /** Resolves the title of a link item from its reference. */
  readonly linkTitle = input<(ref: string) => string>();
  /** Material icon shown on link items. */
  readonly linkIcon = input('link');

  readonly canvasChange = output<CanvasChange>();
  readonly viewportChange = output<CanvasViewport>();
  /** Emits the reference of an activated link item. */
  readonly openLink = output<string>();
  readonly dropFiles = output<CanvasFileDrop>();
  readonly pasteImage = output<CanvasFileDrop>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly pointer = new CanvasPointerController(this);
  protected readonly keyboard = new CanvasKeyboard(this);

  readonly draft = linkedSignal(() => this.body());
  private lastEmitted: CanvasViewport | null = null;
  readonly viewport = viewportState(this.body, () => this.lastEmitted);
  readonly selection = signal<ReadonlySet<string>>(new Set());
  readonly editing = signal<string | null>(null);
  readonly spaceHeld = signal(false);
  protected readonly dragging = signal(false);
  protected readonly marquee = signal<Rect | null>(null);
  private readonly images = new CanvasImageCache();
  private viewportTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly gridImage =
    'radial-gradient(circle, var(--vx-border) 1px, transparent 1.5px)';
  protected readonly gridSize = computed(() => {
    let size = GRID * this.viewport().zoom;
    while (size < 12) {
      size *= 4;
    }
    return `${size}px ${size}px`;
  });
  protected readonly gridPosition = computed(
    () => `${this.viewport().x}px ${this.viewport().y}px`
  );
  protected readonly layerTransform = computed(() => {
    const { x, y, zoom } = this.viewport();
    return `translate(${x}px, ${y}px) scale(${zoom})`;
  });
  protected readonly grabbing = computed(() => {
    if (this.tool() === 'hand' || this.spaceHeld()) {
      return this.dragging() ? 'active' : 'ready';
    }
    return null;
  });

  private readonly selectionScreen = computed(() => {
    const bounds = selectionBounds(this.draft(), this.selection());
    if (!bounds) {
      return null;
    }
    const vp = this.viewport();
    const p = worldToScreen(vp, bounds.x, bounds.y);
    return { x: p.x, y: p.y, w: bounds.w * vp.zoom, h: bounds.h * vp.zoom };
  });
  protected readonly selectionFrame = computed(() => {
    const frame = this.selectionScreen();
    const ids = this.selection();
    const onlyOneItem =
      ids.size === 1 && this.draft().items.some(i => ids.has(i.id));
    return frame && !onlyOneItem ? frame : null;
  });
  protected readonly contextBar = computed(() => {
    const frame = this.selectionScreen();
    if (
      !frame ||
      this.dragging() ||
      this.editing() ||
      this.tool() !== 'select'
    ) {
      return null;
    }
    const texts = this.selectedItems().filter(i => i.type === 'text');
    const colors = new Set(texts.map(i => i.color));
    return {
      x: Math.max(8, frame.x),
      y: Math.max(8, frame.y - 48),
      hasText: texts.length > 0,
      color: colors.size === 1 ? [...colors][0] : null,
    };
  });

  constructor() {
    effect(() => {
      const resolve = this.resolveAsset();
      const items = this.draft().items;
      if (resolve) {
        untracked(() => this.images.load(items, resolve));
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.viewportTimer));
  }

  element(): HTMLElement {
    return this.host.nativeElement;
  }

  commit(body: CanvasDocument, group?: string) {
    const next = { ...body, viewport: this.viewport() };
    this.draft.set(next);
    this.canvasChange.emit({ body: next, group });
  }

  setViewport(viewport: CanvasViewport) {
    this.viewport.set(viewport);
    clearTimeout(this.viewportTimer);
    this.viewportTimer = setTimeout(() => {
      this.lastEmitted = this.viewport();
      this.viewportChange.emit(this.lastEmitted);
    }, VIEWPORT_DEBOUNCE);
  }

  select(ids: Iterable<string>) {
    this.selection.set(new Set(ids));
  }

  startEditing(id: string) {
    this.editing.set(id);
  }

  setDragging(dragging: boolean) {
    this.dragging.set(dragging);
  }

  setMarquee(rect: Rect | null) {
    this.marquee.set(rect);
  }

  createText(at: Point) {
    const item: CanvasItem = {
      id: createId(),
      type: 'text',
      x: Math.round(at.x),
      y: Math.round(at.y - 12),
      w: 240,
      h: 32,
      text: '',
      color: 'none',
      fontSize: 16,
    };
    this.commit(addItem(this.draft(), item));
    this.select([item.id]);
    this.editing.set(item.id);
  }

  stopEditing() {
    const id = this.editing();
    this.editing.set(null);
    const item = this.draft().items.find(i => i.id === id);
    if (item?.type === 'text' && !item.text.trim()) {
      this.commit(removeIds(this.draft(), new Set([item.id])));
      this.select([]);
    }
    this.element().focus({ preventScroll: true });
  }

  selectedItems(): CanvasItem[] {
    const ids = this.selection();
    return this.draft().items.filter(i => ids.has(i.id));
  }

  selectAll() {
    const body = this.draft();
    this.select([...body.items.map(i => i.id), ...body.strokes.map(s => s.id)]);
  }

  removeSelection() {
    this.commit(removeIds(this.draft(), this.selection()));
    this.select([]);
  }

  duplicateSelection() {
    const result = duplicateIds(this.draft(), this.selection());
    this.commit(result.body);
    this.select(result.ids);
  }

  /** World coordinates of the visible center. */
  center(): Point {
    const { width, height } = this.element().getBoundingClientRect();
    return screenToWorld(this.viewport(), width / 2, height / 2);
  }

  /**
   * Adds items centered in the visible area (cascading when several are added)
   * and selects them, e.g. a link card after the user picked its target.
   * Returns the ids of the new items.
   */
  insert(items: CanvasNewItem[]): string[] {
    const result = insertItems(this.draft(), items, this.center());
    this.commit(result.body);
    this.select(result.ids);
    return result.ids;
  }

  bringSelectionToFront() {
    this.commit(bringToFront(this.draft(), this.selection()));
  }

  sendSelectionToBack() {
    this.commit(sendToBack(this.draft(), this.selection()));
  }

  activate(item: CanvasItem) {
    if (item.type === 'text') {
      this.editing.set(item.id);
    } else if (item.type === 'link') {
      this.openLink.emit(item.ref);
    }
  }

  protected setColor(color: CanvasItemColor) {
    this.commit(
      updateItems(this.draft(), this.selection(), item =>
        item.type === 'text' ? { ...item, color } : item
      )
    );
  }

  protected changeFontSize(delta: number) {
    this.commit(
      updateItems(this.draft(), this.selection(), item =>
        item.type === 'text'
          ? {
              ...item,
              fontSize: Math.min(96, Math.max(10, item.fontSize + delta)),
            }
          : item
      )
    );
  }

  protected onTextChange(id: string, edit: CanvasTextEdit) {
    this.commit(
      updateItem(this.draft(), id, { text: edit.text, h: edit.height }),
      `text:${id}`
    );
  }

  protected onStrokes(strokes: InkStroke[]) {
    this.commit({ ...this.draft(), strokes });
  }

  panBy(dx: number, dy: number) {
    const vp = this.viewport();
    this.setViewport({ ...vp, x: vp.x + dx, y: vp.y + dy });
  }

  zoomBy(factor: number) {
    this.zoomTo(this.viewport().zoom * factor);
  }

  zoomTo(zoom: number) {
    const { width, height } = this.element().getBoundingClientRect();
    this.setViewport(zoomAround(this.viewport(), width / 2, height / 2, zoom));
  }

  fit() {
    const { width, height } = this.element().getBoundingClientRect();
    this.setViewport(fitViewport(contentBounds(this.draft()), width, height));
  }

  protected imageSrc(item: CanvasItem): string | undefined {
    return item.type === 'image' ? this.images.urls()[item.assetId] : undefined;
  }

  protected itemTitle(item: CanvasItem): string {
    return item.type === 'link' ? (this.linkTitle()?.(item.ref) ?? '') : '';
  }

  protected onDoubleClick(event: MouseEvent) {
    const target = event.target as Element;
    if (this.tool() !== 'select' || target.closest('textarea')) {
      return;
    }
    const id = target.closest('[data-item-id]')?.getAttribute('data-item-id');
    const item = this.draft().items.find(i => i.id === id);
    if (item) {
      this.select([item.id]);
      this.activate(item);
      return;
    }
    if (!isInkTool(this.tool())) {
      this.createText(this.toWorld(event));
    }
  }

  protected onDragOver(event: DragEvent) {
    if (event.dataTransfer?.types.includes('Files')) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  protected onDrop(event: DragEvent) {
    const files = droppedFiles(event);
    if (files.length) {
      event.preventDefault();
      this.dropFiles.emit({ files, ...this.toWorld(event) });
    }
  }

  protected onPaste(event: ClipboardEvent) {
    if (this.editing()) {
      return;
    }
    const files = pastedImages(event);
    if (files.length) {
      event.preventDefault();
      this.pasteImage.emit({ files, ...this.center() });
    }
  }

  private toWorld(event: MouseEvent): Point {
    const rect = this.element().getBoundingClientRect();
    return screenToWorld(
      this.viewport(),
      event.clientX - rect.left,
      event.clientY - rect.top
    );
  }
}
