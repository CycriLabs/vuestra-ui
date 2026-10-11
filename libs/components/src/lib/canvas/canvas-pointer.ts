import { hitsStroke, round } from '../ink/ink-geometry';
import { InkTool } from '../ink/ink-preferences';
import { CanvasDocument, CanvasItem, CanvasViewport } from './canvas-types';
import {
  clampZoom,
  marqueeHits,
  normalizeRect,
  Point,
  Rect,
  rectContains,
  screenToWorld,
  selectionBounds,
  zoomAround,
} from './canvas-geometry';
import { moveSelection, updateItem } from './canvas-operations';

/** Screen distance before a press turns into a drag. */
const DRAG_THRESHOLD = 3;
/** Screen radius for picking strokes with the select tool. */
const STROKE_PICK_RADIUS = 6;

/** What the pointer controller needs from the canvas component. */
export interface CanvasPointerHost {
  element(): HTMLElement;
  viewport(): CanvasViewport;
  setViewport(viewport: CanvasViewport): void;
  draft(): CanvasDocument;
  commit(body: CanvasDocument, group?: string): void;
  tool(): InkTool;
  selection(): ReadonlySet<string>;
  select(ids: Iterable<string>): void;
  editing(): string | null;
  startEditing(id: string): void;
  createText(at: Point): void;
  spaceHeld(): boolean;
  setDragging(dragging: boolean): void;
  /** Marquee in screen coordinates, `null` to hide it. */
  setMarquee(rect: Rect | null): void;
}

type Gesture =
  | { kind: 'pan'; id: number; x: number; y: number }
  | {
      kind: 'move';
      id: number;
      x: number;
      y: number;
      start: CanvasDocument;
      ids: ReadonlySet<string>;
      moved: boolean;
    }
  | {
      kind: 'resize';
      id: number;
      x: number;
      y: number;
      start: CanvasDocument;
      item: CanvasItem;
    }
  | {
      kind: 'marquee';
      id: number;
      x: number;
      y: number;
      base: ReadonlySet<string>;
    };

interface Pinch {
  distance: number;
  center: Point;
  viewport: CanvasViewport;
}

export function isInkTool(tool: InkTool): boolean {
  return tool === 'pen' || tool === 'highlighter' || tool === 'eraser';
}

/**
 * Pointer and wheel handling of the infinite canvas: panning, pinch zoom,
 * selection, moving, resizing and placing text.
 */
export class CanvasPointerController {
  private gesture: Gesture | null = null;
  private readonly touches = new Map<number, Point>();
  private pinch: Pinch | null = null;

  constructor(private readonly host: CanvasPointerHost) {}

  get panning(): boolean {
    return this.gesture?.kind === 'pan';
  }

  down(event: PointerEvent) {
    const target = event.target as Element;
    if (
      target.closest('textarea, vx-canvas-context-bar, vx-canvas-zoom-controls')
    ) {
      return;
    }
    const local = this.local(event);
    const ink = isInkTool(this.host.tool());

    if (event.pointerType === 'touch' && !ink) {
      this.touches.set(event.pointerId, local);
      if (this.touches.size === 2) {
        this.startPinch();
        return;
      }
    }

    const tool = this.host.tool();
    if (event.button === 1 || tool === 'hand' || this.host.spaceHeld()) {
      this.begin(event, { kind: 'pan', id: event.pointerId, ...local });
      return;
    }
    if (ink || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    this.host.element().focus({ preventScroll: true });
    const world = screenToWorld(this.host.viewport(), local.x, local.y);
    const itemId =
      target.closest('[data-item-id]')?.getAttribute('data-item-id') ?? null;

    if (tool === 'text') {
      const item = this.host.draft().items.find(i => i.id === itemId);
      if (item?.type === 'text') {
        this.host.select([item.id]);
        this.host.startEditing(item.id);
      } else {
        this.host.createText(world);
      }
      event.preventDefault();
      return;
    }

    if (itemId && this.host.editing() === itemId) {
      return;
    }
    if (itemId && target.closest('[data-resize]')) {
      const item = this.host.draft().items.find(i => i.id === itemId);
      if (item) {
        this.begin(event, {
          kind: 'resize',
          id: event.pointerId,
          ...local,
          start: this.host.draft(),
          item,
        });
      }
      return;
    }

    const hit = itemId ?? this.pickStroke(world);
    if (hit) {
      if (this.selectForDrag(hit, event.shiftKey)) {
        this.beginMove(event, local);
      }
      return;
    }

    const bounds = selectionBounds(this.host.draft(), this.host.selection());
    if (bounds && rectContains(bounds, world.x, world.y) && !event.shiftKey) {
      this.beginMove(event, local);
      return;
    }
    if (event.pointerType === 'touch') {
      this.begin(event, { kind: 'pan', id: event.pointerId, ...local });
      return;
    }

    const base = event.shiftKey
      ? new Set(this.host.selection())
      : new Set<string>();
    this.host.select(base);
    this.begin(event, { kind: 'marquee', id: event.pointerId, ...local, base });
  }

  move(event: PointerEvent) {
    if (this.touches.has(event.pointerId)) {
      this.touches.set(event.pointerId, this.local(event));
      if (this.pinch) {
        this.updatePinch();
        return;
      }
    }
    const g = this.gesture;
    if (!g || g.id !== event.pointerId) {
      return;
    }
    const local = this.local(event);
    const vp = this.host.viewport();

    switch (g.kind) {
      case 'pan':
        this.host.setViewport({
          ...vp,
          x: vp.x + local.x - g.x,
          y: vp.y + local.y - g.y,
        });
        this.gesture = { ...g, ...local };
        break;
      case 'move': {
        if (
          !g.moved &&
          Math.hypot(local.x - g.x, local.y - g.y) < DRAG_THRESHOLD
        ) {
          return;
        }
        g.moved = true;
        this.host.setDragging(true);
        const dx = (local.x - g.x) / vp.zoom;
        const dy = (local.y - g.y) / vp.zoom;
        this.host.commit(
          moveSelection(g.start, g.ids, dx, dy),
          `move:${[...g.ids].join(',')}`
        );
        break;
      }
      case 'resize': {
        this.host.setDragging(true);
        const item = g.item;
        const w = Math.max(40, item.w + (local.x - g.x) / vp.zoom);
        const h =
          item.type === 'image'
            ? (w * item.h) / Math.max(item.w, 1)
            : Math.max(24, item.h + (local.y - g.y) / vp.zoom);
        this.host.commit(
          updateItem(g.start, item.id, { w: round(w), h: round(h) }),
          `resize:${item.id}`
        );
        break;
      }
      case 'marquee': {
        const screen = normalizeRect(g.x, g.y, local.x, local.y);
        this.host.setMarquee(screen);
        const a = screenToWorld(vp, screen.x, screen.y);
        const b = screenToWorld(vp, screen.x + screen.w, screen.y + screen.h);
        const hits = marqueeHits(
          this.host.draft(),
          normalizeRect(a.x, a.y, b.x, b.y)
        );
        this.host.select(new Set([...g.base, ...hits]));
        break;
      }
    }
  }

  up(event: PointerEvent) {
    this.touches.delete(event.pointerId);
    if (this.touches.size < 2) {
      this.pinch = null;
    }
    if (this.gesture?.id !== event.pointerId) {
      return;
    }
    this.gesture = null;
    this.host.setDragging(false);
    this.host.setMarquee(null);
  }

  wheel(event: WheelEvent) {
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const dx = event.deltaX * scale;
    const dy = event.deltaY * scale;
    const vp = this.host.viewport();
    if (event.ctrlKey || event.metaKey) {
      const local = this.local(event);
      this.host.setViewport(
        zoomAround(vp, local.x, local.y, vp.zoom * Math.exp(-dy * 0.01))
      );
      return;
    }
    if (event.shiftKey && dx === 0) {
      this.host.setViewport({ ...vp, x: vp.x - dy });
      return;
    }
    this.host.setViewport({ ...vp, x: vp.x - dx, y: vp.y - dy });
  }

  private begin(event: PointerEvent, gesture: Gesture) {
    event.preventDefault();
    this.gesture = gesture;
    this.host.element().setPointerCapture(event.pointerId);
  }

  private beginMove(event: PointerEvent, local: Point) {
    this.begin(event, {
      kind: 'move',
      id: event.pointerId,
      ...local,
      start: this.host.draft(),
      ids: new Set(this.host.selection()),
      moved: false,
    });
  }

  /** Updates the selection for a press on `id`; whether a drag may follow. */
  private selectForDrag(id: string, toggle: boolean): boolean {
    const selection = this.host.selection();
    if (toggle) {
      const next = new Set(selection);
      if (next.has(id)) {
        next.delete(id);
        this.host.select(next);
        return false;
      }
      next.add(id);
      this.host.select(next);
      return true;
    }
    if (!selection.has(id)) {
      this.host.select([id]);
    }
    return true;
  }

  private pickStroke(world: Point): string | null {
    const radius = STROKE_PICK_RADIUS / this.host.viewport().zoom;
    const strokes = this.host.draft().strokes;
    for (let i = strokes.length - 1; i >= 0; i--) {
      if (hitsStroke(strokes[i], world.x, world.y, radius)) {
        return strokes[i].id;
      }
    }
    return null;
  }

  private startPinch() {
    const [a, b] = [...this.touches.values()];
    if (this.gesture) {
      this.gesture = null;
      this.host.setDragging(false);
      this.host.setMarquee(null);
    }
    this.pinch = {
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      viewport: this.host.viewport(),
    };
  }

  private updatePinch() {
    const pinch = this.pinch;
    if (!pinch) {
      return;
    }
    const [a, b] = [...this.touches.values()];
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const zoom = clampZoom((pinch.viewport.zoom * distance) / pinch.distance);
    const world = screenToWorld(pinch.viewport, pinch.center.x, pinch.center.y);
    this.host.setViewport({
      x: center.x - world.x * zoom,
      y: center.y - world.y * zoom,
      zoom,
    });
  }

  private local(event: MouseEvent): Point {
    const rect = this.host.element().getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
