import { Component, computed, input, output } from '@angular/core';
import { Opening } from '../model/floor-plan.types';

/** Wall stroke width 8 + 4: the height of the gap cut into the wall. */
export const CUT_H = 12;

interface OpeningVm {
  half: number;
  length: number;
  cutY: number;
  family: 'door' | 'casement' | 'slide';
  amount: number;
  mirror: string;
  // swing families
  arcLen: number;
  doorArcD: string;
  casementArcLeftD: string;
  casementArcRightD: string;
  arcDashOffset: number;
  leafAngle: number;
  // slide family
  sliderStyle: 'single' | 'bypass' | 'biparting';
  panelT: number;
  slideShift: number;
  bypassOff: number;
}

/**
 * A door or window symbol, drawn centered at the origin in the wall's local
 * frame and translated/rotated into place (symbol geometry ported from
 * easy-floorplan, MIT license). The wall gap itself is cut by the canvas'
 * shared mask; this renders only jambs, leaves/panels and swing arcs.
 *
 * Editor preview state: swing doors show open with their arc, casement
 * windows show closed (intact glass line), sliders show 55% open so the slide
 * direction and panel arrangement are visible.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vpFloorOpening]',
  template: `
    @let v = vm();
    <svg:g [attr.transform]="v.mirror">
      <svg:rect
        class="opening-hit"
        [attr.height]="hit().h"
        [attr.width]="hit().w"
        [attr.x]="-hit().w / 2"
        [attr.y]="-hit().h / 2"
      />
      @switch (v.family) {
        @case ('door') {
          <svg:path
            class="arc"
            [attr.d]="v.doorArcD"
            [attr.stroke-dasharray]="v.arcLen"
            [attr.stroke-dashoffset]="v.arcDashOffset"
          />
          <svg:g [attr.transform]="'translate(' + -v.half + ' 0)'">
            <svg:g [attr.transform]="'rotate(' + v.leafAngle + ')'">
              <svg:rect
                class="leaf"
                height="2.5"
                x="0"
                y="-1.25"
                [attr.width]="v.length"
              />
            </svg:g>
          </svg:g>
        }
        @case ('casement') {
          <svg:line
            class="jamb"
            [attr.x1]="-v.half"
            [attr.x2]="-v.half"
            [attr.y1]="-v.cutY"
            [attr.y2]="v.cutY"
          />
          <svg:line
            class="jamb"
            [attr.x1]="v.half"
            [attr.x2]="v.half"
            [attr.y1]="-v.cutY"
            [attr.y2]="v.cutY"
          />
          <svg:path
            class="arc"
            [attr.d]="v.casementArcLeftD"
            [attr.stroke-dasharray]="v.arcLen"
            [attr.stroke-dashoffset]="v.arcDashOffset"
          />
          <svg:path
            class="arc"
            [attr.d]="v.casementArcRightD"
            [attr.stroke-dasharray]="v.arcLen"
            [attr.stroke-dashoffset]="v.arcDashOffset"
          />
          <svg:g [attr.transform]="'translate(' + -v.half + ' 0)'">
            <svg:g [attr.transform]="'rotate(' + v.leafAngle + ')'">
              <svg:rect
                class="leaf"
                height="2.5"
                x="0"
                y="-1.25"
                [attr.width]="v.half"
              />
            </svg:g>
          </svg:g>
          <svg:g [attr.transform]="'translate(' + v.half + ' 0)'">
            <svg:g [attr.transform]="'rotate(' + -v.leafAngle + ')'">
              <svg:rect
                class="leaf"
                height="2.5"
                y="-1.25"
                [attr.width]="v.half"
                [attr.x]="-v.half"
              />
            </svg:g>
          </svg:g>
        }
        @case ('slide') {
          <svg:line
            class="jamb"
            [attr.x1]="-v.half"
            [attr.x2]="-v.half"
            [attr.y1]="-v.cutY"
            [attr.y2]="v.cutY"
          />
          <svg:line
            class="jamb"
            [attr.x1]="v.half"
            [attr.x2]="v.half"
            [attr.y1]="-v.cutY"
            [attr.y2]="v.cutY"
          />
          @switch (v.sliderStyle) {
            @case ('bypass') {
              <svg:line
                class="track"
                [attr.x1]="-v.half"
                [attr.x2]="v.half"
                [attr.y1]="-v.bypassOff"
                [attr.y2]="-v.bypassOff"
              />
              <svg:line
                class="track"
                [attr.x1]="-v.half"
                [attr.x2]="v.half"
                [attr.y1]="v.bypassOff"
                [attr.y2]="v.bypassOff"
              />
              <svg:rect
                class="leaf"
                [attr.height]="v.panelT"
                [attr.width]="v.half"
                [attr.x]="-v.half"
                [attr.y]="v.bypassOff - v.panelT / 2"
              />
              <svg:g [attr.transform]="'translate(' + -v.slideShift + ' 0)'">
                <svg:rect
                  class="leaf"
                  x="0"
                  [attr.height]="v.panelT"
                  [attr.width]="v.half"
                  [attr.y]="-v.bypassOff - v.panelT / 2"
                />
              </svg:g>
            }
            @case ('biparting') {
              <svg:line
                class="track"
                y1="0"
                y2="0"
                [attr.x1]="-v.half"
                [attr.x2]="v.half"
              />
              <svg:g [attr.transform]="'translate(' + -v.slideShift + ' 0)'">
                <svg:rect
                  class="leaf"
                  [attr.height]="v.panelT"
                  [attr.width]="v.half"
                  [attr.x]="-v.half"
                  [attr.y]="-v.panelT / 2"
                />
              </svg:g>
              <svg:g [attr.transform]="'translate(' + v.slideShift + ' 0)'">
                <svg:rect
                  class="leaf"
                  x="0"
                  [attr.height]="v.panelT"
                  [attr.width]="v.half"
                  [attr.y]="-v.panelT / 2"
                />
              </svg:g>
            }
            @default {
              <svg:line
                class="track"
                y1="0"
                y2="0"
                [attr.x1]="-v.half"
                [attr.x2]="v.half"
              />
              <svg:g [attr.transform]="'translate(' + v.slideShift + ' 0)'">
                <svg:rect
                  class="leaf"
                  [attr.height]="v.panelT"
                  [attr.width]="v.length"
                  [attr.x]="-v.half"
                  [attr.y]="-v.panelT / 2"
                />
              </svg:g>
            }
          }
        }
      }
    </svg:g>
  `,
  styles: `
    :host {
      color: var(--vx-foreground, #1f2937);
    }
    :host(.selected) {
      color: var(--vx-primary, #0369a1);
    }
    .opening-hit {
      fill: transparent;
      cursor: move;
    }
    .leaf {
      fill: currentColor;
    }
    .jamb {
      stroke: currentColor;
      stroke-width: 2;
    }
    .arc {
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
    }
    .track {
      stroke: currentColor;
      stroke-width: 0.75;
      opacity: 0.6;
    }
  `,
  host: {
    '[class.selected]': 'selected()',
    '[attr.transform]': 'transform()',
    // On the host so the leaf and arc (painted over the hit rect) grab too.
    '(pointerdown)': 'grab.emit($event)',
  },
})
export class VpFloorOpening {
  readonly opening = input.required<Opening>();
  readonly selected = input(false);
  /** Minimum grab-target size in virtual units (see the canvas). */
  readonly minHit = input(0);

  readonly grab = output<PointerEvent>();

  /**
   * Hit box centered on the wall line: taller than the wall's own hit line
   * (openings render on top of walls, so they win the overlap) and never
   * smaller than a comfortable grab target.
   */
  protected readonly hit = computed(() => {
    const m = this.minHit();
    return {
      w: Math.max(this.opening().length + 8, m),
      h: Math.max(CUT_H * 3, m * 1.25),
    };
  });

  protected readonly transform = computed(() => {
    const o = this.opening();
    return `translate(${o.x} ${o.y}) rotate(${o.angle})`;
  });

  protected readonly vm = computed<OpeningVm>(() => {
    const o = this.opening();
    const half = o.length / 2;
    const motion = o.motion ?? 'swing';
    const family =
      motion === 'slide' ? 'slide' : o.type === 'window' ? 'casement' : 'door';
    const amount = family === 'door' ? 1 : family === 'slide' ? 0.55 : 0;
    const arcLen =
      family === 'door' ? (Math.PI / 2) * o.length : (Math.PI / 2) * half;
    const sx = o.flipH ? -1 : 1;
    const sy = o.flipV ? -1 : 1;
    return {
      half,
      length: o.length,
      cutY: CUT_H / 2,
      family,
      amount,
      mirror: `scale(${sx} ${sy})`,
      arcLen,
      doorArcD: `M ${half} 0 A ${o.length} ${o.length} 0 0 0 ${-half} ${-o.length}`,
      casementArcLeftD: `M 0 0 A ${half} ${half} 0 0 0 ${-half} ${-half}`,
      casementArcRightD: `M 0 0 A ${half} ${half} 0 0 1 ${half} ${-half}`,
      arcDashOffset: arcLen * (1 - amount),
      leafAngle: -90 * amount,
      sliderStyle: motion === 'slide' ? (o.sliderStyle ?? 'single') : 'single',
      panelT: o.type === 'window' ? 1.5 : 2.5,
      slideShift:
        (o.sliderStyle === 'bypass' || o.sliderStyle === 'biparting'
          ? half
          : o.length) * amount,
      bypassOff: 1.75,
    };
  });
}
