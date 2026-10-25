/** Safari's non-standard trackpad pinch event. */
interface GestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

interface TrackedPointer {
  x: number;
  y: number;
  startX: number;
  startY: number;
}

/** Movement (px) below which a pointer up counts as a click. */
const CLICK_TOLERANCE = 4;

/**
 * Translates Ctrl/⌘ + wheel, Safari trackpad gestures and two-finger touch
 * pinches into zoom changes anchored at the gesture position.
 */
export class PdfZoomGestures {
  private readonly pointers = new Map<number, TrackedPointer>();
  private pinch: { distance: number; zoom: number } | null = null;
  private gestureZoom = 1;

  constructor(
    private readonly zoom: () => number,
    private readonly setZoom: (zoom: number, x: number, y: number) => void
  ) {}

  wheel(event: WheelEvent) {
    if (!event.ctrlKey && !event.metaKey) {
      return;
    }
    event.preventDefault();
    // trackpad pinches report small deltas, mouse wheels large ones
    const delta = Math.max(-100, Math.min(100, event.deltaY));
    this.setZoom(
      this.zoom() * Math.exp(-delta * 0.01),
      event.clientX,
      event.clientY
    );
  }

  gesture(event: Event) {
    const gesture = event as GestureEvent;
    event.preventDefault();
    if (event.type === 'gesturestart') {
      this.gestureZoom = this.zoom();
      return;
    }
    if (event.type === 'gesturechange') {
      this.setZoom(
        this.gestureZoom * gesture.scale,
        gesture.clientX,
        gesture.clientY
      );
    }
  }

  pointerDown(event: PointerEvent) {
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
    });
    if (event.pointerType === 'touch' && this.touchCount() === 2) {
      this.pinch = { distance: this.distance(), zoom: this.zoom() };
    }
  }

  pointerMove(event: PointerEvent) {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) {
      return;
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (this.pinch && this.touchCount() === 2) {
      const [a, b] = [...this.pointers.values()];
      this.setZoom(
        (this.pinch.zoom * this.distance()) / this.pinch.distance,
        (a.x + b.x) / 2,
        (a.y + b.y) / 2
      );
    }
  }

  /** Returns whether the pointer barely moved, i.e. it was a click/tap. */
  pointerUp(event: PointerEvent): boolean {
    const pointer = this.pointers.get(event.pointerId);
    this.pointers.delete(event.pointerId);
    if (this.touchCount() < 2) {
      this.pinch = null;
    }
    return (
      !!pointer &&
      Math.hypot(
        event.clientX - pointer.startX,
        event.clientY - pointer.startY
      ) <= CLICK_TOLERANCE
    );
  }

  private touchCount(): number {
    return this.pointers.size;
  }

  private distance(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  }
}
