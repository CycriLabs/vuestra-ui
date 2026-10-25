import { Component, computed, input, output } from '@angular/core';
import {
  CenteredBox,
  RESIZE_HANDLES,
  ResizeHandle,
  resizeCursor,
} from '../geometry/geometry';

export interface ResizeGrab {
  event: PointerEvent;
  handle: ResizeHandle;
}

/** Visible handle size and rotate-stem length, in on-screen px. */
const HANDLE_PX = 9;
const ROTATE_STEM_PX = 26;

interface HandleVm {
  handle: ResizeHandle;
  x: number;
  y: number;
  cursor: string;
}

/**
 * Resize and/or rotate handles for the single selected element, drawn in its
 * rotated frame: all eight for furniture, the two ends for an opening, only
 * the rotate knob for texts and markers. With corners present, edge handles
 * hide while the box is too small on screen to leave its body grabbable.
 * Gestures are run by the canvas.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vpFloorTransformHandles]',
  template: `
    @if (rotatable()) {
      <svg:line
        class="stem"
        x1="0"
        x2="0"
        [attr.stroke-width]="px()"
        [attr.y1]="-box().h / 2"
        [attr.y2]="rotateY()"
      />
      <svg:circle
        class="handle"
        cx="0"
        [attr.cy]="rotateY()"
        [attr.r]="(HANDLE_PX / 2 + 1) * px()"
        [attr.stroke-width]="1.5 * px()"
      />
      <svg:circle
        class="hit rotate"
        cx="0"
        [attr.cy]="rotateY()"
        [attr.r]="minHit() / 2"
        (pointerdown)="rotateGrab.emit($event)"
      />
    }
    @for (h of handleVms(); track $index) {
      <svg:rect
        class="handle"
        [attr.height]="HANDLE_PX * px()"
        [attr.stroke-width]="1.5 * px()"
        [attr.width]="HANDLE_PX * px()"
        [attr.x]="h.x - (HANDLE_PX / 2) * px()"
        [attr.y]="h.y - (HANDLE_PX / 2) * px()"
      />
      <svg:circle
        class="hit"
        [attr.cx]="h.x"
        [attr.cy]="h.y"
        [attr.r]="minHit() / 2"
        [style.cursor]="h.cursor"
        (pointerdown)="resizeGrab.emit({ event: $event, handle: h.handle })"
      />
    }
  `,
  styles: `
    .stem {
      stroke: var(--vx-primary, #0369a1);
      pointer-events: none;
    }
    .handle {
      fill: var(--vx-background, #fff);
      stroke: var(--vx-primary, #0369a1);
      pointer-events: none;
    }
    .hit {
      fill: transparent;
    }
    .hit.rotate {
      cursor: grab;
    }
  `,
  host: {
    '[attr.transform]': 'transform()',
  },
})
export class VpFloorTransformHandles {
  readonly box = input.required<CenteredBox>();
  readonly handles = input<readonly ResizeHandle[]>(RESIZE_HANDLES);
  readonly rotatable = input(true);
  /** Minimum grab-target size in virtual units (see the canvas). */
  readonly minHit = input.required<number>();

  readonly resizeGrab = output<ResizeGrab>();
  readonly rotateGrab = output<PointerEvent>();

  protected readonly HANDLE_PX = HANDLE_PX;

  /** One on-screen px in virtual units (the grab target is 24px). */
  protected readonly px = computed(() => this.minHit() / 24);

  protected readonly transform = computed(() => {
    const b = this.box();
    return `translate(${b.x} ${b.y}) rotate(${b.angle ?? 0})`;
  });

  protected readonly rotateY = computed(
    () => -this.box().h / 2 - ROTATE_STEM_PX * this.px()
  );

  protected readonly handleVms = computed<HandleVm[]>(() => {
    const { w, h, angle } = this.box();
    const all = this.handles();
    // Next to corners, an edge handle needs ~3 grab targets of side length
    // to not crowd out the corners and the body.
    const room = all.some(hd => hd.sx && hd.sy) ? 3 * this.minHit() : 0;
    return all
      .filter(
        hd => (hd.sx === 0 ? w > room : true) && (hd.sy === 0 ? h > room : true)
      )
      .map(handle => ({
        handle,
        x: (handle.sx * w) / 2,
        y: (handle.sy * h) / 2,
        cursor: resizeCursor(handle, angle),
      }));
  });
}
