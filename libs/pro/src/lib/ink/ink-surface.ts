import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { InkStroke } from './ink-types';
import { createId, DEFAULT_PRESSURE, hitsStroke, round } from './ink-geometry';
import { InkPreferences, InkTool } from './ink-preferences';
import { drawStroke, drawStrokes } from './ink-render';

/** Pixel radius of the eraser, independent of zoom. */
const ERASER_RADIUS = 10;
/** Smoothing factor for stylus input (1 = none). */
const SMOOTHING = 0.55;
/** Pen button reported by most styluses for the eraser end/button. */
const ERASER_BUTTON = 5;

interface ActiveStroke {
  pointerId: number;
  stroke: InkStroke;
}

/**
 * A transparent drawing layer. Coordinates are mapped between screen and the
 * surface's own unit space via `scale` and `offsetX/Y`:
 * `screen = unit * scale + offset`.
 *
 * The surface only captures input while a drawing tool (pen, highlighter or
 * eraser) is active; otherwise events pass through to the content below.
 */
@Component({
  selector: 'vp-ink-surface',
  template: `
    <canvas #base class="pointer-events-none absolute inset-0"></canvas>
    <canvas #live class="pointer-events-none absolute inset-0"></canvas>
  `,
  host: {
    class: 'absolute inset-0 block select-none',
    '[class.pointer-events-none]': '!capturing()',
    '[class.cursor-crosshair]': 'capturing() && tool() !== "eraser"',
    '[class.cursor-cell]': 'tool() === "eraser"',
    '[style.touch-action]': 'capturing() ? "none" : null',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerUp($event)',
  },
})
export class VpInkSurface {
  readonly strokes = input.required<readonly InkStroke[]>();
  readonly tool = input<InkTool>('select');
  readonly scale = input(1);
  readonly offsetX = input(0);
  readonly offsetY = input(0);
  /**
   * How finger input is handled while fingers shouldn't draw: `scroll` the
   * nearest scrollable ancestor or `emit` {@link touchPan} for the parent.
   */
  readonly touchPanMode = input<'scroll' | 'emit'>('scroll');

  readonly strokesChange = output<InkStroke[]>();
  readonly touchPan = output<{ dx: number; dy: number }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly preferences = inject(InkPreferences);
  private readonly baseCanvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('base');
  private readonly liveCanvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('live');

  protected readonly capturing = computed(() => {
    const tool = this.tool();
    return tool === 'pen' || tool === 'highlighter' || tool === 'eraser';
  });

  private active: ActiveStroke | null = null;
  private erasing: number | null = null;
  private panning: { pointerId: number; x: number; y: number } | null = null;
  private size = { width: 0, height: 0 };
  private foreground = '#111';

  constructor() {
    const observer = new ResizeObserver(() => this.resize());
    observer.observe(this.host.nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());

    afterRenderEffect(() => {
      this.strokes();
      this.scale();
      this.offsetX();
      this.offsetY();
      this.redraw();
    });
  }

  protected onPointerDown(event: PointerEvent) {
    if (!this.capturing() || this.active || this.erasing !== null) {
      return;
    }
    if (event.pointerType === 'pen') {
      this.preferences.stylusDetected.set(true);
    }
    if (event.pointerType === 'touch' && this.preferences.fingersPan()) {
      this.panning = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    event.preventDefault();
    this.host.nativeElement.setPointerCapture(event.pointerId);

    if (this.tool() === 'eraser' || event.button === ERASER_BUTTON) {
      this.erasing = event.pointerId;
      this.eraseAt(event);
      return;
    }

    const pen = this.tool() === 'highlighter' ? 'highlighter' : 'pen';
    const settings = this.preferences.settingsFor(pen);
    this.active = {
      pointerId: event.pointerId,
      stroke: {
        id: createId(),
        pen,
        color: settings.color,
        // keep the visual width constant regardless of zoom
        width: round(settings.width / this.scale()) || 0.1,
        points: [],
      },
    };
    this.addPoint(this.active.stroke, event, false);
    this.drawLive();
  }

  protected onPointerMove(event: PointerEvent) {
    if (this.panning?.pointerId === event.pointerId) {
      const dx = event.clientX - this.panning.x;
      const dy = event.clientY - this.panning.y;
      this.panning = { ...this.panning, x: event.clientX, y: event.clientY };
      this.pan(dx, dy);
      return;
    }
    if (this.erasing === event.pointerId) {
      this.eraseAt(event);
      return;
    }
    if (this.active?.pointerId !== event.pointerId) {
      return;
    }
    const events = event.getCoalescedEvents?.() ?? [];
    for (const e of events.length ? events : [event]) {
      this.addPoint(this.active.stroke, e, true);
    }
    this.drawLive();
  }

  protected onPointerUp(event: PointerEvent) {
    if (this.panning?.pointerId === event.pointerId) {
      this.panning = null;
      return;
    }
    if (this.erasing === event.pointerId) {
      this.erasing = null;
      return;
    }
    if (this.active?.pointerId !== event.pointerId) {
      return;
    }
    const { stroke } = this.active;
    this.active = null;
    this.clearLive();
    if (stroke.points.length >= 3) {
      this.strokesChange.emit([...this.strokes(), stroke]);
    }
  }

  private addPoint(stroke: InkStroke, event: PointerEvent, smooth: boolean) {
    const rect = this.host.nativeElement.getBoundingClientRect();
    let x = (event.clientX - rect.left - this.offsetX()) / this.scale();
    let y = (event.clientY - rect.top - this.offsetY()) / this.scale();
    const pressure =
      event.pointerType === 'pen' && event.pressure > 0
        ? event.pressure
        : DEFAULT_PRESSURE;

    const pts = stroke.points;
    const n = pts.length;
    if (smooth && n >= 3) {
      const px = pts[n - 3];
      const py = pts[n - 2];
      if (Math.hypot(x - px, y - py) < 0.6 / this.scale()) {
        return;
      }
      if (event.pointerType === 'pen') {
        x = px + (x - px) * SMOOTHING;
        y = py + (y - py) * SMOOTHING;
      }
    }
    pts.push(round(x), round(y), Math.round(pressure * 100) / 100);
  }

  private eraseAt(event: PointerEvent) {
    const rect = this.host.nativeElement.getBoundingClientRect();
    const x = (event.clientX - rect.left - this.offsetX()) / this.scale();
    const y = (event.clientY - rect.top - this.offsetY()) / this.scale();
    const radius = ERASER_RADIUS / this.scale();
    const strokes = this.strokes();
    const remaining = strokes.filter(s => !hitsStroke(s, x, y, radius));
    if (remaining.length !== strokes.length) {
      this.strokesChange.emit(remaining);
    }
  }

  private pan(dx: number, dy: number) {
    if (this.touchPanMode() === 'emit') {
      this.touchPan.emit({ dx, dy });
      return;
    }
    scrollParent(this.host.nativeElement)?.scrollBy(-dx, -dy);
  }

  private resize() {
    const { width, height } = this.host.nativeElement.getBoundingClientRect();
    if (width === this.size.width && height === this.size.height) {
      return;
    }
    this.size = { width, height };
    const ratio = window.devicePixelRatio || 1;
    for (const canvas of [this.baseCanvas(), this.liveCanvas()]) {
      const el = canvas.nativeElement;
      el.width = Math.max(1, Math.round(width * ratio));
      el.height = Math.max(1, Math.round(height * ratio));
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
    }
    this.redraw();
  }

  private prepare(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(
      ratio * this.scale(),
      0,
      0,
      ratio * this.scale(),
      ratio * this.offsetX(),
      ratio * this.offsetY()
    );
    return ctx;
  }

  private redraw() {
    this.foreground = getComputedStyle(this.host.nativeElement).color || '#111';
    const ctx = this.prepare(this.baseCanvas().nativeElement);
    if (ctx) {
      drawStrokes(ctx, this.strokes(), this.foreground);
    }
  }

  private drawLive() {
    const ctx = this.prepare(this.liveCanvas().nativeElement);
    if (ctx && this.active) {
      // a copy, so the cached Path2D of the growing stroke isn't reused
      drawStroke(ctx, { ...this.active.stroke }, this.foreground);
    }
  }

  private clearLive() {
    this.prepare(this.liveCanvas().nativeElement);
  }
}

function scrollParent(element: HTMLElement): HTMLElement | null {
  let current = element.parentElement;
  while (current) {
    const { overflowY } = getComputedStyle(current);
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      current.scrollHeight > current.clientHeight
    ) {
      return current;
    }
    current = current.parentElement;
  }
  return document.scrollingElement as HTMLElement | null;
}
