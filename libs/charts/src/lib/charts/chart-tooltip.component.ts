import { Component, computed, inject } from '@angular/core';
import { TranslocoDatePipe, TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { ChartService } from './chart.service';

/** Offset between the pointer and the tooltip in pixels. */
const OFFSET = 12;

/**
 * Tooltip listing the values of all series at the hovered x value. Rendered
 * as HTML on top of the SVG, so that it can size itself to its content.
 */
@Component({
  selector: 'eamc-chart-tooltip',
  imports: [TranslocoDatePipe, TranslocoDecimalPipe],
  template: `
    @if (hovered(); as hovered) {
      <div
        class="tooltip"
        role="tooltip"
        [style.left.px]="position()?.x"
        [style.top.px]="position()?.y"
        [style.transform]="position()?.transform"
      >
        <div class="title">
          {{ hovered.x | translocoDate: config().tooltipFormat }}
        </div>
        @for (point of hovered.points; track $index) {
          <div class="row">
            <span class="swatch" [style.background-color]="point.color"></span>
            @if (point.label) {
              <span>{{ point.label }}</span>
            }
            <span class="value">
              {{ point.origin.y | translocoDecimal: config().yAxisFormat }}
            </span>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .tooltip {
      position: absolute;
      z-index: 1;
      pointer-events: none;
      min-width: 8rem;
      padding: 0.375rem 0.625rem;
      border: 1px solid var(--vx-border, #e0e0e0);
      border-radius: 0.375rem;
      background: var(--vx-card, white);
      color: var(--vx-card-foreground, black);
      font-size: 0.75rem;
      line-height: 1.25rem;
      white-space: nowrap;
      box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
    }
    .title {
      font-weight: 600;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }
    .swatch {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 9999px;
    }
    .value {
      margin-left: auto;
      padding-left: 0.75rem;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class ChartTooltipComponent {
  private readonly chartService = inject(ChartService);

  protected readonly config = this.chartService.config;
  protected readonly hovered = this.chartService.hovered;

  // The tooltip flips to the other side of the pointer in the right / bottom
  // half of the chart, so that it never overflows the chart.
  protected readonly position = computed(() => {
    const pointer = this.chartService.pointer();
    if (!pointer) {
      return null;
    }
    const flipX = pointer.x > this.chartService.width() / 2;
    const flipY = pointer.y > this.chartService.height() / 2;
    return {
      x: pointer.x + (flipX ? -OFFSET : OFFSET),
      y: pointer.y + (flipY ? -OFFSET : OFFSET),
      transform: `translate(${flipX ? '-100%' : '0'}, ${flipY ? '-100%' : '0'})`,
    };
  });
}
