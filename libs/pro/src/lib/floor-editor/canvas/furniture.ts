import { Component, computed, input, output } from '@angular/core';
import { Furniture, FURNITURE_COLOR } from '../model/floor-plan.types';
import { furnitureGlyph, GlyphPrimitive } from './furniture-glyph';

/**
 * A furniture/fixture line-art diagram: the glyph primitives from
 * `furnitureGlyph()` inside a w×h box centered at the origin, plus a
 * transparent hit rect and — when selected — a dashed outline.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vpFloorFurniture]',
  template: `
    <svg:rect
      class="furn-hit"
      [attr.height]="hit().h"
      [attr.width]="hit().w"
      [attr.x]="-hit().w / 2"
      [attr.y]="-hit().h / 2"
    />
    @for (p of prims(); track $index) {
      @switch (p.kind) {
        @case ('line') {
          <svg:line
            [attr.opacity]="p.opacity ?? null"
            [attr.stroke]="color()"
            [attr.stroke-width]="p.width ?? 2"
            [attr.x1]="p.x1"
            [attr.x2]="p.x2"
            [attr.y1]="p.y1"
            [attr.y2]="p.y2"
          />
        }
        @case ('circle') {
          <svg:circle
            fill="none"
            [attr.cx]="p.cx"
            [attr.cy]="p.cy"
            [attr.opacity]="p.opacity ?? null"
            [attr.r]="p.r"
            [attr.stroke]="color()"
            [attr.stroke-width]="p.width ?? 2"
          />
        }
        @case ('ellipse') {
          <svg:ellipse
            [attr.cx]="p.cx"
            [attr.cy]="p.cy"
            [attr.fill]="p.fillOpacity !== undefined ? color() : 'none'"
            [attr.fill-opacity]="p.fillOpacity ?? null"
            [attr.rx]="p.rx"
            [attr.ry]="p.ry"
            [attr.stroke]="color()"
            [attr.stroke-width]="p.width ?? 2"
          />
        }
        @case ('rect') {
          <svg:rect
            [attr.fill]="p.fillOpacity !== undefined ? color() : 'none'"
            [attr.fill-opacity]="p.fillOpacity ?? null"
            [attr.height]="p.h"
            [attr.opacity]="p.opacity ?? null"
            [attr.rx]="p.rx ?? null"
            [attr.stroke]="color()"
            [attr.stroke-dasharray]="p.dash ?? null"
            [attr.stroke-width]="p.width ?? 2"
            [attr.width]="p.w"
            [attr.x]="p.x"
            [attr.y]="p.y"
          />
        }
        @case ('path') {
          <svg:path
            fill="none"
            [attr.d]="p.d"
            [attr.stroke]="color()"
            [attr.stroke-width]="p.width ?? 2"
          />
        }
        @case ('polygon') {
          <svg:polygon
            stroke-linejoin="round"
            stroke-width="2"
            [attr.fill]="color()"
            [attr.fill-opacity]="p.fillOpacity ?? 0.12"
            [attr.points]="p.points"
            [attr.stroke]="color()"
          />
        }
      }
    }
    @if (selected()) {
      <svg:rect
        class="furn-outline"
        [attr.height]="furniture().h + 8"
        [attr.width]="furniture().w + 8"
        [attr.x]="-furniture().w / 2 - 4"
        [attr.y]="-furniture().h / 2 - 4"
      />
    }
  `,
  styles: `
    .furn-hit {
      fill: transparent;
      cursor: move;
    }
    .furn-outline {
      fill: none;
      stroke: var(--vx-primary, #0369a1);
      stroke-width: 1.5;
      stroke-dasharray: 6 4;
      pointer-events: none;
    }
  `,
  host: {
    '[attr.transform]': 'transform()',
    // On the host, not the hit rect: the glyph strokes and fills are painted
    // on top of the rect and would otherwise swallow the press.
    '(pointerdown)': 'grab.emit($event)',
  },
})
export class VpFloorFurniture {
  readonly furniture = input.required<Furniture>();
  readonly selected = input(false);
  /** Minimum grab-target size in virtual units (see the canvas). */
  readonly minHit = input(0);

  readonly grab = output<PointerEvent>();

  protected readonly color = computed(
    () => this.furniture().color ?? FURNITURE_COLOR
  );

  protected readonly hit = computed(() => {
    const { w, h } = this.furniture();
    const m = this.minHit();
    return { w: Math.max(w + 4, m), h: Math.max(h + 4, m) };
  });

  protected readonly transform = computed(() => {
    const f = this.furniture();
    return `translate(${f.x} ${f.y}) rotate(${f.angle ?? 0})`;
  });

  protected readonly prims = computed<GlyphPrimitive[]>(() => {
    const f = this.furniture();
    return furnitureGlyph(f.type, f.w, f.h, f.hand);
  });
}
