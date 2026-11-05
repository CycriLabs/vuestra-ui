import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon, IconSize } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import {
  applyDelta,
  AttachedCorner,
  attachedCorners,
  DRAG_THRESHOLD,
  ENDPOINT_SNAP,
  nearestCorner,
  CenteredBox,
  OrigPos,
  RESIZE_HANDLES,
  ResizeHandle,
  resizeBox,
  rotationTowards,
  Sel,
  selKey,
  snapWallEnd,
  WALL_SNAP,
} from '../geometry/geometry';
import { snapToWall } from '../geometry/opening-snap';
import {
  DEFAULT_MARKER_ICON,
  DEFAULT_MARKER_SIZE,
  DEFAULT_TEXT_SIZE,
  Floor,
  FloorMarker,
  FloorText,
  Furniture,
  Opening,
  Wall,
} from '../model/floor-plan.types';
import { FloorEditorStore } from '../state/floor-editor-store';
import { FloorImageUrls } from '../state/floor-image-urls';
import { DragHistoryToken } from '../state/history';
import { fitViewport } from '../state/viewport';
import { VpFloorFurniture } from './furniture';
import { CUT_H, VpFloorOpening } from './opening';
import { VpFloorTransformHandles, ResizeGrab } from './transform-handles';
import { VpFloorWall, WallHandleGrab } from './wall';

let nextMaskId = 0;

/**
 * Minimum on-screen size (px) of a grab target. Element hit areas are sized in
 * virtual units, so without a floor they shrink with the canvas and zoom.
 */
const MIN_HIT_PX = 24;

/** Max delay (ms) between two presses on the same marker to activate it. */
const DOUBLE_PRESS_MS = 400;

/** Zoom step of the +/- buttons, as a factor. */
const ZOOM_STEP = 1.25;

/** Rotation snap step (degrees); Alt rotates freely. */
const ROTATE_SNAP_DEG = 15;

/** Smallest width/height (or opening length) a resize can produce. */
const MIN_RESIZE = 10;

/** An opening resizes along the wall only, from either end. */
const OPENING_HANDLES: readonly ResizeHandle[] = [
  { sx: -1, sy: 0 },
  { sx: 1, sy: 0 },
];
const NO_HANDLES: readonly ResizeHandle[] = [];

/** `.fp-marker .mlabel` height (12px × 1.2) plus the 2px gap to the badge. */
const MARKER_LABEL_OFFSET = 12 * 1.2 + 2;

/** The selected element as a box with handles; geometry in virtual units. */
interface TransformTarget {
  sel: Sel;
  box: CenteredBox;
  handles: readonly ResizeHandle[];
  rotatable: boolean;
}

type GestureKind = 'wall' | 'marquee' | 'drag' | 'pan' | 'transform';

interface ActivePan {
  /** Pointer (client px) and viewport offset at pointerdown. */
  startX: number;
  startY: number;
  viewX: number;
  viewY: number;
  /**
   * View-only mode: a left press that may still turn out to be a click —
   * selecting this marker, or clearing the selection when null.
   */
  click?: { marker: FloorMarker | null };
}

interface ActiveTransform {
  /** The element's box as it was at pointerdown. */
  target: TransformTarget;
  /** A resize handle, or null for the rotate handle. */
  handle: ResizeHandle | null;
  start: { x: number; y: number };
  moved: boolean;
  token: DragHistoryToken | null;
}

interface ActiveDrag {
  primary: Sel;
  /** Raw (unsnapped) virtual pointer position at pointerdown. */
  start: { x: number; y: number };
  orig: Map<string, OrigPos>;
  /** Set for a wall endpoint-handle drag. */
  endpoint?: 1 | 2;
  /** Coincident corners of other walls that travel along (Alt detaches). */
  attached?: AttachedCorner[];
  /** True once the pointer left the click threshold — history is pushed then. */
  moved: boolean;
  token: DragHistoryToken | null;
}

/**
 * The drawing surface: an SVG stage in virtual coordinates plus an HTML
 * overlay for texts and markers, owning the single-pointer gesture state
 * machine (draw wall / place opening / marquee / drag / pan / resize+rotate).
 *
 * The stage is laid out at 1 px per virtual unit and positioned by a CSS
 * `translate() scale()` from the store's viewport, inside a clipping wrapper
 * (a pannable, zoomable canvas). `getScreenCTM()` includes CSS transforms, so
 * it stays the one and only screen→model transform.
 */
@Component({
  selector: 'vp-floor-editor-canvas',
  imports: [
    Button,
    Icon,
    VpFloorFurniture,
    VpFloorOpening,
    VpFloorTransformHandles,
    VpFloorWall,
    Tooltip,
  ],
  templateUrl: './floor-editor-canvas.html',
  styleUrl: './floor-editor-canvas.css',
})
export class VpFloorEditorCanvas {
  protected readonly store = inject(FloorEditorStore);
  protected readonly images = inject(FloorImageUrls);
  private readonly injector = inject(Injector);

  /** A marker was double-clicked. */
  readonly markerActivate = output<FloorMarker>();
  /**
   * View-only mode: a marker was clicked (or activated by keyboard), or a
   * click on the background cleared the selection (null).
   */
  readonly markerSelect = output<FloorMarker | null>();

  private readonly svgRef =
    viewChild.required<ElementRef<SVGSVGElement>>('stageSvg');
  private readonly wrapRef =
    viewChild.required<ElementRef<HTMLDivElement>>('wrap');

  protected readonly maskId = `vp-floor-mask-${nextMaskId++}`;
  protected readonly maskRef = `url(#${this.maskId})`;
  protected readonly defaultTextSize = DEFAULT_TEXT_SIZE;

  private gesture: GestureKind | null = null;
  private gesturePointer: number | null = null;
  private marqueeAdd = false;
  private drag: ActiveDrag | null = null;
  private pan: ActivePan | null = null;
  private transform: ActiveTransform | null = null;
  /** True while a pan gesture runs (grabbing cursor). */
  protected readonly panning = signal(false);
  /**
   * Last marker press, for double-press activation. `dblclick` can't be used:
   * the stage SVG captures the pointer, so the click events target it.
   */
  private lastMarkerPress: { id: string; time: number } | null = null;
  /**
   * View-only mode: the marker under the current press. Its pointerdown runs
   * before the wrapper's, which starts the pan and takes this over.
   */
  private pressedMarker: FloorMarker | null = null;

  protected readonly plan = this.store.plan;
  protected readonly floor = this.store.activeFloor;

  /** Size of the visible canvas area in px, tracked by a ResizeObserver. */
  private readonly wrapSize = signal({ w: 0, h: 0 });

  /** `MIN_HIT_PX` in virtual units at the current zoom. */
  protected readonly minHit = computed(() => MIN_HIT_PX / this.store.zoom());
  /** One screen px in virtual units, for hairlines (grid, marquee). */
  protected readonly px = computed(() => 1 / this.store.zoom());

  protected readonly stageTransform = computed(() => {
    const v = this.store.viewport();
    return `translate(${v.x}px, ${v.y}px) scale(${v.zoom})`;
  });

  /**
   * Handles for the single selected element: furniture resizes and rotates,
   * openings resize along their wall, texts and markers rotate.
   */
  protected readonly transformTarget = computed<TransformTarget | null>(() => {
    const sel = this.store.selectedOne();
    if (!sel || this.store.tool() !== 'select' || this.store.readonly()) {
      return null;
    }
    const el = this.store.findElement(sel);
    if (!el) return null;
    switch (sel.kind) {
      case 'furniture':
        return {
          sel,
          box: el as Furniture,
          handles: RESIZE_HANDLES,
          rotatable: true,
        };
      case 'opening': {
        const o = el as Opening;
        return {
          sel,
          box: { x: o.x, y: o.y, w: o.length, h: CUT_H, angle: o.angle },
          handles: OPENING_HANDLES,
          rotatable: false,
        };
      }
      case 'text': {
        const t = el as FloorText;
        // Approximate the label's line box; the knob sits above it.
        const h = (t.size ?? DEFAULT_TEXT_SIZE) * 1.2;
        return {
          sel,
          box: { x: t.x, y: t.y, w: 0, h, angle: t.angle },
          handles: NO_HANDLES,
          rotatable: true,
        };
      }
      case 'marker': {
        const m = el as FloorMarker;
        // Only the badge rotates; with a label below, the badge sits higher
        // than the marker's (centered) anchor.
        const y = m.label ? m.y - MARKER_LABEL_OFFSET / 2 : m.y;
        return {
          sel,
          box: { x: m.x, y, w: 0, h: this.markerSize(m), angle: m.angle },
          handles: NO_HANDLES,
          rotatable: true,
        };
      }
      default:
        return null;
    }
  });

  /** The view drags instead of using the tool (pan tool or Space held). */
  protected readonly panReady = computed(
    () => this.store.tool() === 'pan' || this.store.panKey()
  );

  constructor() {
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const wrap = this.wrapRef().nativeElement;
      const observer = new ResizeObserver(() => {
        const first = this.wrapSize().w === 0;
        this.wrapSize.set({ w: wrap.clientWidth, h: wrap.clientHeight });
        // Fit once the canvas has a size; later resizes keep the view.
        if (first && wrap.clientWidth > 0) this.fitView();
      });
      observer.observe(wrap);
      this.injector.get(DestroyRef).onDestroy(() => observer.disconnect());
    });
    // A plan loaded from outside gets fitted into view.
    effect(() => {
      this.store.externalPlans();
      untracked(() => {
        if (this.wrapSize().w > 0) this.fitView();
      });
    });
  }

  protected readonly zoomPercent = computed(() =>
    Math.round(this.store.zoom() * 100)
  );

  protected readonly viewBox = computed(
    () => `0 0 ${this.plan().width} ${this.plan().height}`
  );

  protected readonly gridLines = computed(() => {
    const { width, height } = this.plan();
    const g = this.store.grid();
    if (g < 2) return [];
    const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let x = g; x < width; x += g)
      lines.push({ x1: x, y1: 0, x2: x, y2: height });
    for (let y = g; y < height; y += g)
      lines.push({ x1: 0, y1: y, x2: width, y2: y });
    return lines;
  });

  protected readonly marqueeRect = computed(() => {
    const m = this.store.marquee();
    if (!m) return null;
    return {
      x: Math.min(m.x0, m.x1),
      y: Math.min(m.y0, m.y1),
      w: Math.abs(m.x1 - m.x0),
      h: Math.abs(m.y1 - m.y0),
    };
  });

  protected isSelected(kind: Sel['kind'], id: string): boolean {
    return this.store.isSelected(kind, id);
  }

  protected markerSize(m: FloorMarker): number {
    return m.size ?? DEFAULT_MARKER_SIZE;
  }

  protected markerIcon(m: FloorMarker): string {
    return m.icon ?? DEFAULT_MARKER_ICON;
  }

  protected markerIconSize(m: FloorMarker): IconSize {
    const size = this.markerSize(m);
    if (size <= 24) return 'xs';
    if (size <= 40) return 's';
    if (size <= 56) return 'm';
    return 'l';
  }

  // ---- coordinate transform -------------------------------------------------

  private toVirtual(ev: PointerEvent): { x: number; y: number } {
    const svg = this.svgRef().nativeElement;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
      ctm.inverse()
    );
    return { x: pt.x, y: pt.y };
  }

  // ---- gesture lifecycle ------------------------------------------------------

  private beginGesture(ev: PointerEvent, kind: GestureKind): void {
    this.gesture = kind;
    this.gesturePointer = ev.pointerId;
    try {
      this.wrapRef().nativeElement.setPointerCapture(ev.pointerId);
    } catch {
      // Pointer may be gone already (e.g. synthetic events in tests).
    }
  }

  private endGesture(): void {
    if (this.gesturePointer !== null) {
      try {
        this.wrapRef().nativeElement.releasePointerCapture(this.gesturePointer);
      } catch {
        // Capture may have been lost with the pointer itself.
      }
    }
    this.gesture = null;
    this.gesturePointer = null;
    this.drag = null;
    this.pan = null;
    this.transform = null;
    this.panning.set(false);
  }

  /** Abort the active gesture, rolling a moved drag back. Returns whether one was active. */
  cancelGesture(): boolean {
    const active =
      this.gesture !== null ||
      this.store.draftWall() !== null ||
      this.store.marquee() !== null;
    if (this.drag?.moved) this.store.cancelDrag(this.drag.token);
    if (this.transform?.moved) this.store.cancelDrag(this.transform.token);
    this.store.draftWall.set(null);
    this.store.marquee.set(null);
    this.endGesture();
    return active;
  }

  // ---- pointer handlers -----------------------------------------------------------

  /**
   * Middle button, or left button with the pan tool / Space held — or in
   * view-only mode, where every left press pans (and a click selects).
   */
  private wantsPan(ev: PointerEvent): boolean {
    return (
      ev.button === 1 ||
      (ev.button === 0 && (this.panReady() || this.store.readonly()))
    );
  }

  /**
   * Bubbled pointerdown of the whole canvas area: starts a pan. Element and
   * canvas handlers below it ignore pan presses, so they arrive here.
   */
  protected onWrapDown(ev: PointerEvent): void {
    const marker = this.pressedMarker;
    this.pressedMarker = null;
    if (this.gesturePointer !== null || !this.wantsPan(ev)) return;
    ev.preventDefault();
    const v = this.store.viewport();
    this.pan = {
      startX: ev.clientX,
      startY: ev.clientY,
      viewX: v.x,
      viewY: v.y,
      // a press on a disabled marker still pans, but selects nothing
      click:
        this.store.readonly() && ev.button === 0 && !marker?.disabled
          ? { marker }
          : undefined,
    };
    this.panning.set(true);
    this.beginGesture(ev, 'pan');
  }

  /** Suppress the browser's middle-click autoscroll. */
  protected onWrapMouseDown(ev: MouseEvent): void {
    if (ev.button === 1) ev.preventDefault();
  }

  protected onCanvasDown(ev: PointerEvent): void {
    if (this.gesturePointer !== null || ev.button !== 0 || this.wantsPan(ev)) {
      return;
    }
    this.store.endBurst();
    const raw = this.toVirtual(ev);
    const tool = this.store.tool();
    switch (tool) {
      case 'wall': {
        const s = this.snapWallStart(raw);
        this.store.draftWall.set({ x1: s.x, y1: s.y, x2: s.x, y2: s.y });
        this.beginGesture(ev, 'wall');
        break;
      }
      case 'door':
      case 'window':
        this.store.addOpening(tool, raw.x, raw.y);
        break;
      default: {
        this.marqueeAdd = ev.shiftKey || ev.ctrlKey || ev.metaKey;
        this.store.marquee.set({ x0: raw.x, y0: raw.y, x1: raw.x, y1: raw.y });
        this.beginGesture(ev, 'marquee');
      }
    }
  }

  protected onMarkerDown(ev: PointerEvent, marker: FloorMarker): void {
    if (this.store.readonly()) {
      // Let it bubble: the wrapper pans, and selects on a click.
      this.pressedMarker = marker;
      return;
    }
    const last = this.lastMarkerPress;
    if (
      ev.button === 0 &&
      last?.id === marker.id &&
      ev.timeStamp - last.time < DOUBLE_PRESS_MS
    ) {
      this.lastMarkerPress = null;
      this.markerActivate.emit(marker);
    } else {
      this.lastMarkerPress = { id: marker.id, time: ev.timeStamp };
    }
    this.onElementDown(ev, { kind: 'marker', id: marker.id });
  }

  /** View-only mode: Enter/Space on a focused marker selects it. */
  protected onMarkerKey(ev: Event, marker: FloorMarker): void {
    if (!this.store.readonly() || marker.disabled) return;
    ev.preventDefault();
    this.selectMarker(marker);
  }

  /** View-only mode: select a marker, or clear the selection with null. */
  private selectMarker(marker: FloorMarker | null): void {
    if (marker) {
      this.store.selectOne({ kind: 'marker', id: marker.id });
    } else if (this.store.selection().length) {
      this.store.clearSelection();
    } else {
      return;
    }
    this.markerSelect.emit(marker);
  }

  /** Whether a press on an element or handle may start a select-tool gesture. */
  private canGrab(ev: PointerEvent): boolean {
    return (
      this.store.tool() === 'select' &&
      !this.store.readonly() &&
      this.gesturePointer === null &&
      ev.button === 0 &&
      !this.panReady()
    );
  }

  protected onElementDown(ev: PointerEvent, sel: Sel): void {
    if (!this.canGrab(ev)) return;
    ev.stopPropagation();
    ev.preventDefault();
    this.store.endBurst();
    if (!this.selectForPointer(ev, sel)) return;
    this.drag = {
      primary: sel,
      start: this.toVirtual(ev),
      orig: this.store.snapshotSelection(),
      attached:
        sel.kind === 'wall' && !ev.altKey
          ? attachedCorners(this.floor().walls, sel.id)
          : undefined,
      moved: false,
      token: null,
    };
    this.beginGesture(ev, 'drag');
  }

  protected onWallHandleDown(grabbed: WallHandleGrab, wall: Wall): void {
    const ev = grabbed.event;
    if (!this.canGrab(ev)) return;
    ev.stopPropagation();
    ev.preventDefault();
    const sel: Sel = { kind: 'wall', id: wall.id };
    this.store.selectOne(sel);
    this.drag = {
      primary: sel,
      start: this.toVirtual(ev),
      orig: this.store.snapshotSelection(),
      endpoint: grabbed.endpoint,
      attached: ev.altKey
        ? undefined
        : attachedCorners(this.floor().walls, wall.id, grabbed.endpoint),
      moved: false,
      token: null,
    };
    this.beginGesture(ev, 'drag');
  }

  protected onResizeDown(grab: ResizeGrab, target: TransformTarget): void {
    this.beginTransform(grab.event, target, grab.handle);
  }

  protected onRotateDown(ev: PointerEvent, target: TransformTarget): void {
    this.beginTransform(ev, target, null);
  }

  private beginTransform(
    ev: PointerEvent,
    target: TransformTarget,
    handle: ResizeHandle | null
  ): void {
    if (!this.canGrab(ev)) return;
    ev.stopPropagation();
    ev.preventDefault();
    this.store.endBurst();
    this.transform = {
      target,
      handle,
      start: this.toVirtual(ev),
      moved: false,
      token: null,
    };
    this.beginGesture(ev, 'transform');
  }

  protected onCanvasMove(ev: PointerEvent): void {
    if (ev.pointerId !== this.gesturePointer) return;
    // A move without buttons means we lost the pointerup — recover.
    if (ev.buttons === 0) {
      this.cancelGesture();
      return;
    }
    if (this.gesture === 'pan' && this.pan) {
      const p = this.pan;
      this.store.viewport.update(v => ({
        ...v,
        x: p.viewX + ev.clientX - p.startX,
        y: p.viewY + ev.clientY - p.startY,
      }));
      return;
    }
    const raw = this.toVirtual(ev);
    switch (this.gesture) {
      case 'transform':
        this.applyTransform(raw, ev);
        break;
      case 'wall': {
        const d = this.store.draftWall();
        if (!d) return;
        const end = snapWallEnd(
          this.floor().walls,
          d.x1,
          d.y1,
          raw.x,
          raw.y,
          v => this.store.snap(v),
          this.store.freeWalls()
        );
        this.store.draftWall.set({ ...d, x2: end.x, y2: end.y });
        break;
      }
      case 'marquee': {
        const m = this.store.marquee();
        if (m) this.store.marquee.set({ ...m, x1: raw.x, y1: raw.y });
        break;
      }
      case 'drag':
        this.applyDrag(raw, ev.altKey);
        break;
    }
  }

  protected onCanvasUp(ev: PointerEvent): void {
    if (ev.pointerId !== this.gesturePointer) return;
    switch (this.gesture) {
      case 'pan': {
        const p = this.pan;
        const moved =
          p &&
          Math.hypot(ev.clientX - p.startX, ev.clientY - p.startY) >
            DRAG_THRESHOLD;
        if (p?.click && !moved) this.selectMarker(p.click.marker);
        break;
      }
      case 'wall': {
        const d = this.store.draftWall();
        this.store.draftWall.set(null);
        if (d && (d.x1 !== d.x2 || d.y1 !== d.y2)) {
          this.store.addWall(d.x1, d.y1, d.x2, d.y2);
        }
        break;
      }
      case 'marquee': {
        const m = this.store.marquee();
        this.store.marquee.set(null);
        if (m) {
          const moved = Math.hypot(m.x1 - m.x0, m.y1 - m.y0) > DRAG_THRESHOLD;
          if (moved) this.store.applyMarquee(m, this.marqueeAdd);
          else if (!this.marqueeAdd) this.store.clearSelection();
        }
        break;
      }
    }
    this.endGesture();
  }

  protected onPointerCancel(ev: PointerEvent): void {
    if (ev.pointerId !== this.gesturePointer) return;
    this.cancelGesture();
  }

  // ---- resize / rotate ------------------------------------------------------------------

  private applyTransform(
    raw: { x: number; y: number },
    ev: PointerEvent
  ): void {
    const t = this.transform;
    if (!t) return;
    if (!t.moved) {
      if (Math.hypot(raw.x - t.start.x, raw.y - t.start.y) <= DRAG_THRESHOLD) {
        return;
      }
      t.moved = true;
      t.token = this.store.pushDragHistory();
    }
    const { sel, box } = t.target;
    if (!t.handle) {
      const angle = rotationTowards(
        box.x,
        box.y,
        raw.x,
        raw.y,
        ev.altKey ? 0 : ROTATE_SNAP_DEG
      );
      this.store.emitElement(sel.kind, sel.id, { angle });
      return;
    }
    // Alt = no snapping (as for walls); Shift keeps the aspect ratio.
    const r = resizeBox(box, t.handle, raw.x, raw.y, {
      min: MIN_RESIZE,
      snap: ev.altKey ? undefined : v => this.store.snap(v),
      keepAspect: ev.shiftKey,
    });
    this.store.emitElement(
      sel.kind,
      sel.id,
      // An opening's box width is its length; the center slides along the wall.
      sel.kind === 'opening' ? { x: r.x, y: r.y, length: r.w } : r
    );
  }

  // ---- drag application --------------------------------------------------------------

  private applyDrag(raw: { x: number; y: number }, alt: boolean): void {
    const d = this.drag;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(raw.x - d.start.x, raw.y - d.start.y) <= DRAG_THRESHOLD) {
        return;
      }
      d.moved = true;
      d.token = this.store.pushDragHistory();
    }
    if (d.endpoint) {
      this.applyEndpointDrag(d, raw, alt);
      return;
    }
    if (d.primary.kind === 'opening' && this.store.selection().length === 1) {
      this.applyOpeningDrag(d, raw);
      return;
    }
    this.applyGroupDrag(d, raw, alt);
  }

  private applyEndpointDrag(
    d: ActiveDrag,
    raw: { x: number; y: number },
    alt: boolean
  ): void {
    const f = this.floor();
    const attached = alt ? undefined : d.attached;
    const excluded = new Set([
      d.primary.id,
      ...(attached?.map(a => a.id) ?? []),
    ]);
    const corner = nearestCorner(
      f.walls.filter(w => !excluded.has(w.id)),
      raw.x,
      raw.y,
      ENDPOINT_SNAP
    );
    const target = corner ?? {
      x: this.store.snap(raw.x),
      y: this.store.snap(raw.y),
    };
    const moveEnd = (w: Wall, end: 1 | 2): Wall =>
      end === 1
        ? { ...w, x1: target.x, y1: target.y }
        : { ...w, x2: target.x, y2: target.y };
    const walls = f.walls.map(w => {
      let next = w;
      if (w.id === d.primary.id && d.endpoint) next = moveEnd(next, d.endpoint);
      for (const a of attached ?? []) {
        if (a.id === w.id) next = moveEnd(next, a.end);
      }
      return next;
    });
    this.store.emitFloor({ walls });
  }

  private applyOpeningDrag(d: ActiveDrag, raw: { x: number; y: number }): void {
    const f = this.floor();
    const hit = snapToWall(raw.x, raw.y, f.walls, WALL_SNAP);
    const openings = f.openings.map(o => {
      if (o.id !== d.primary.id) return o;
      return hit
        ? { ...o, x: hit.x, y: hit.y, angle: hit.angle }
        : { ...o, x: this.store.snap(raw.x), y: this.store.snap(raw.y) };
    });
    this.store.emitFloor({ openings });
  }

  private applyGroupDrag(
    d: ActiveDrag,
    raw: { x: number; y: number },
    alt: boolean
  ): void {
    const f = this.floor();
    const o = d.orig.get(selKey(d.primary));
    const refX = o?.kind === 'wall' ? o.x1 : (o?.x ?? d.start.x);
    const refY = o?.kind === 'wall' ? o.y1 : (o?.y ?? d.start.y);
    // Snap the primary's reference point, keeping relative offsets intact.
    const dx = this.store.snap(refX + raw.x - d.start.x) - refX;
    const dy = this.store.snap(refY + raw.y - d.start.y) - refY;
    const patch: Partial<Floor> = applyDelta(f, dx, dy, d.orig);
    const attached = alt ? undefined : d.attached;
    if (attached && patch.walls) {
      const selected = this.store.selectedKeys();
      patch.walls = patch.walls.map(w => {
        let next = w;
        for (const a of attached) {
          if (a.id !== w.id || selected.has(`wall:${w.id}`)) continue;
          next =
            a.end === 1
              ? { ...next, x1: a.x0 + dx, y1: a.y0 + dy }
              : { ...next, x2: a.x0 + dx, y2: a.y0 + dy };
        }
        return next;
      });
    }
    this.store.emitFloor(patch);
  }

  private selectForPointer(ev: PointerEvent, sel: Sel): boolean {
    const additive = ev.shiftKey || ev.ctrlKey || ev.metaKey;
    if (additive) {
      this.store.toggleSelected(sel);
      return this.store.isSelected(sel.kind, sel.id);
    }
    if (!this.store.isSelected(sel.kind, sel.id)) this.store.selectOne(sel);
    return true;
  }

  private snapWallStart(raw: { x: number; y: number }): {
    x: number;
    y: number;
  } {
    if (!this.store.freeWalls()) {
      const corner = nearestCorner(
        this.floor().walls,
        raw.x,
        raw.y,
        ENDPOINT_SNAP
      );
      if (corner) return corner;
    }
    return { x: this.store.snap(raw.x), y: this.store.snap(raw.y) };
  }

  // ---- viewport ------------------------------------------------------------------------

  /**
   * Wheel pans the view (trackpad two-finger scroll, Shift = horizontal);
   * Ctrl/⌘ + wheel — also what a trackpad pinch sends — zooms around the
   * pointer.
   */
  protected onWheel(ev: WheelEvent): void {
    ev.preventDefault();
    const wrap = this.wrapRef().nativeElement;
    // Normalize line/page deltas (Firefox mice) to px.
    const unit =
      ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? wrap.clientHeight : 1;
    if (ev.ctrlKey || ev.metaKey) {
      const box = wrap.getBoundingClientRect();
      this.store.zoomAt(
        this.store.zoom() * Math.exp(-ev.deltaY * unit * 0.002),
        ev.clientX - box.left,
        ev.clientY - box.top
      );
      return;
    }
    let dx = ev.deltaX * unit;
    let dy = ev.deltaY * unit;
    if (ev.shiftKey && dx === 0) [dx, dy] = [dy, 0];
    this.store.panBy(-dx, -dy);
  }

  protected zoomOut(): void {
    this.zoomAtCenter(this.store.zoom() / ZOOM_STEP);
  }

  protected zoomIn(): void {
    this.zoomAtCenter(this.store.zoom() * ZOOM_STEP);
  }

  protected resetZoom(): void {
    this.zoomAtCenter(1);
  }

  /** Zoom (never above 100%) and center so the whole plan is visible. */
  protected fitView(): void {
    const wrap = this.wrapRef().nativeElement;
    const { width, height } = this.plan();
    this.store.viewport.set(
      fitViewport(width, height, wrap.clientWidth, wrap.clientHeight)
    );
  }

  private zoomAtCenter(zoom: number): void {
    const wrap = this.wrapRef().nativeElement;
    this.store.zoomAt(zoom, wrap.clientWidth / 2, wrap.clientHeight / 2);
  }
}
