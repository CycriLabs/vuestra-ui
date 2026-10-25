import { Component, computed, inject } from '@angular/core';
import { TranslocoDatePipe, TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { ChartService } from './chart.service';

/** Offset between the pointer and the tooltip in pixels. */
const OFFSET = 12;

/**
 * Tooltip listing the values of all series at the hovered x value or
 * category. Rendered as HTML on top of the SVG, so that it can size itself to
 * its content.
 */
@Component({
  selector: 'vc-chart-tooltip',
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
          @if (hovered.category; as category) {
            {{ category.label }}
          } @else {
            {{ hovered.x | translocoDate: config().tooltipFormat }}
          }
        </div>
        @if (hovered.category?.unavailable && config().unavailableLabel) {
          <div class="unavailable">{{ config().unavailableLabel }}</div>
        }
        @for (point of hovered.points; track $index) {
          <div class="row">
            <span
              class="swatch"
              [class.hatched]="point.series.fill === 'hatched'"
              [style.--swatch]="point.color"
            ></span>
            @if (point.label) {
              <span>{{ point.label }}</span>
            }
            <span class="value">
              @if (formatter(); as formatter) {
                {{ formatter(point.origin.y, point.series) }}
              } @else {
                {{ point.origin.y | translocoDecimal: config().yAxisFormat }}
              }
            </span>
          </div>
        }
        @if (total(); as total) {
          <div class="row total">
            <span>{{ config().tooltipTotalLabel }}</span>
            <span class="value">
              @if (formatter(); as formatter) {
                {{ formatter(total.value, total.series) }}
              } @else {
                {{ total.value | translocoDecimal: config().yAxisFormat }}
              }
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
    .unavailable {
      color: var(--vx-on-muted, #71717a);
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
      background: var(--swatch);
    }
    .swatch.hatched {
      background: repeating-linear-gradient(
        45deg,
        var(--swatch) 0 2px,
        transparent 2px 4px
      );
      box-shadow: inset 0 0 0 1px var(--swatch);
    }
    .total {
      margin-top: 0.125rem;
      border-top: 1px solid var(--vx-border, #e0e0e0);
      font-weight: 600;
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
  protected readonly formatter = this.chartService.tooltipFormatter;

  // the sum is formatted like a value of the first hovered series
  protected readonly total = computed(() => {
    const points = this.hovered()?.points ?? [];
    if (!this.config().tooltipTotalLabel || points.length === 0) {
      return null;
    }
    return {
      value: points.reduce((sum, point) => sum + point.origin.y, 0),
      series: points[0].series,
    };
  });

  // The tooltip flips to the other side of the pointer in the right / bottom
  // half of the chart, so that it never overflows the chart.
  protected readonly position = computed(() => {
    const pointer =
      this.chartService.pointer() ?? this.chartService.focusAnchor();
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
