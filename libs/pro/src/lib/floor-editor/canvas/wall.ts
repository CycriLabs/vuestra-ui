import { Component, computed, input, output } from '@angular/core';
import { Wall } from '../model/floor-plan.types';

export interface WallHandleGrab {
  event: PointerEvent;
  endpoint: 1 | 2;
}

/**
 * One wall segment: an invisible wide hit line for grabbing, the visible
 * masked stroke (round caps form the corner joins), and — when selected —
 * two endpoint handles for stretching.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vpFloorWall]',
  template: `
    <svg:line
      class="wall-hit"
      [attr.stroke-width]="hitWidth()"
      [attr.x1]="wall().x1"
      [attr.x2]="wall().x2"
      [attr.y1]="wall().y1"
      [attr.y2]="wall().y2"
      (pointerdown)="grab.emit($event)"
    />
    <svg:line
      class="wall-stroke"
      [attr.mask]="maskRef()"
      [attr.x1]="wall().x1"
      [attr.x2]="wall().x2"
      [attr.y1]="wall().y1"
      [attr.y2]="wall().y2"
    />
    @if (selected()) {
      @for (end of ends; track end) {
        <svg:circle
          class="wall-handle"
          [attr.cx]="end === 1 ? wall().x1 : wall().x2"
          [attr.cy]="end === 1 ? wall().y1 : wall().y2"
          [attr.r]="handleRadius()"
          [attr.stroke-width]="minHit() / 12"
        />
        <svg:circle
          class="wall-handle-hit"
          [attr.cx]="end === 1 ? wall().x1 : wall().x2"
          [attr.cy]="end === 1 ? wall().y1 : wall().y2"
          [attr.r]="handleHitRadius()"
          (pointerdown)="grabHandle.emit({ event: $event, endpoint: end })"
        />
      }
    }
  `,
  styles: `
    .wall-hit {
      stroke: transparent;
      cursor: move;
    }
    .wall-stroke {
      stroke: var(--vx-foreground, #1f2937);
      stroke-width: 8;
      stroke-linecap: round;
      pointer-events: none;
    }
    :host(.selected) .wall-stroke {
      stroke: var(--vx-primary, #0369a1);
    }
    .wall-handle {
      fill: var(--vx-background, #fff);
      stroke: var(--vx-primary, #0369a1);
      pointer-events: none;
    }
    .wall-handle-hit {
      fill: transparent;
      cursor: grab;
    }
  `,
  host: {
    '[class.selected]': 'selected()',
  },
})
export class VpFloorWall {
  readonly wall = input.required<Wall>();
  readonly selected = input(false);
  /** `url(#…)` reference to the shared opening cut mask. */
  readonly maskRef = input.required<string>();
  /** Minimum grab-target size in virtual units (see the canvas). */
  readonly minHit = input(0);

  protected readonly ends = [1, 2] as const;
  protected readonly hitWidth = computed(() => Math.max(22, this.minHit()));
  /** The visible handle never shrinks below ~6px on screen. */
  protected readonly handleRadius = computed(() =>
    Math.max(9, this.minHit() / 4)
  );
  /** Handles get a generous hit circle: they are the precise targets. */
  protected readonly handleHitRadius = computed(() =>
    Math.max(14, this.minHit() * 0.75)
  );

  readonly grab = output<PointerEvent>();
  readonly grabHandle = output<WallHandleGrab>();
}
