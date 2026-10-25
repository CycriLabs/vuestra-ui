import {
  Component,
  computed,
  contentChild,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslocoDatePipe, TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { ChartCenter } from './chart-center';
import { DEFAULT_CONFIG, mergeWithDefault } from './chart-config';
import { donutRing, donutRingPath, isRound } from './chart-donut';
import { ChartCrosshairComponent } from './chart-crosshair.component';
import {
  ChartCategory,
  ChartCategoryClick,
  ChartData,
  ChartValueFormatter,
} from './chart-data';
import { ChartDataPointHighlightComponent } from './chart-data-point-highlight.component';
import { ChartGridComponent } from './chart-grid.component';
import { ChartHost } from './chart-host';
import { ChartTooltipComponent } from './chart-tooltip.component';
import { ChartZoomComponent } from './chart-zoom.component';
import { ChartService, Point } from './chart.service';

@Component({
  selector: 'vc-chart',
  imports: [
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    ChartCrosshairComponent,
    ChartDataPointHighlightComponent,
    ChartGridComponent,
    ChartTooltipComponent,
    ChartZoomComponent,
  ],
  templateUrl: './chart.component.html',
  styles: `
    :host {
      display: block;
      position: relative;
      user-select: none;
    }
    svg {
      display: block;
      outline: none;
    }
    svg:focus-visible {
      border-radius: 0.25rem;
      box-shadow: 0 0 0 2px var(--vx-ring, #2196f3);
    }
    .donut-segment {
      stroke: var(--vx-card, white);
    }
    .center {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      overflow: hidden;
      border-radius: 50%;
    }
    .unavailable {
      fill: var(--vx-muted, #f4f4f5);
    }
    .unavailable-label {
      fill: var(--vx-on-muted, #71717a);
    }
  `,
  providers: [
    {
      provide: ChartService,
      useFactory: () => inject(ChartComponent).chartService,
    },
  ],
})
export class ChartComponent implements ChartHost {
  readonly config = input(DEFAULT_CONFIG, { transform: mergeWithDefault });
  readonly data = input<ChartData[]>([]);
  readonly width = input(800);
  readonly height = input(500);
  /** Categories of the x axis of bar charts, see `DataPoint.x`. */
  readonly categories = input<ChartCategory[]>([]);
  /** Formats the values in the tooltip, defaults to the `yAxisFormat`. */
  readonly tooltipFormatter = input<ChartValueFormatter>();
  /** Accessible name of the chart, e.g. its title. */
  readonly label = input<string>();

  /** Content projected into the center of donut charts, see `ChartCenter`. */
  protected readonly center = contentChild(ChartCenter);

  /** Emitted when a category of a bar chart is clicked. */
  readonly categoryClick = output<ChartCategoryClick>();

  /** Shared with the chart parts, see `providers`. */
  readonly chartService = new ChartService(this);

  protected readonly clipPathId = this.chartService.clipPathId;
  protected readonly plot = this.chartService.plot;
  protected readonly xAxisTicks = this.chartService.xAxisTicks;
  protected readonly yAxisTicks = this.chartService.yAxisTicks;
  protected readonly series = this.chartService.series;
  protected readonly seriesStyles = this.chartService.seriesStyles;
  protected readonly bars = this.chartService.bars;
  protected readonly unavailableBands = this.chartService.unavailableBands;
  protected readonly donutSegments = this.chartService.donutSegments;
  protected readonly donutTotal = this.chartService.donutTotal;
  protected readonly isRound = computed(() => isRound(this.config().type));
  /** Muted ring or disc shown instead of the segments if there is nothing to show. */
  protected readonly donutTrack = computed(() =>
    this.donutTotal() ? null : donutRingPath(this.plot(), this.config().type)
  );
  /** Square inside the donut hole the projected center content is placed in. */
  protected readonly donutHole = computed(() => {
    const { centerX, centerY, innerRadius } = donutRing(this.plot(), 'donut');
    return {
      left: centerX - innerRadius,
      top: centerY - innerRadius,
      size: 2 * innerRadius,
    };
  });

  protected onMouseMove(event: MouseEvent) {
    this.chartService.pointerMove(this.toSvgPoint(event));
  }

  protected onMouseDown(event: MouseEvent) {
    this.chartService.pointerDown(this.toSvgPoint(event));
  }

  protected onMouseUp(event: MouseEvent) {
    this.chartService.pointerUp(this.toSvgPoint(event));
  }

  protected onClick(event: MouseEvent) {
    const index = this.chartService.categoryAt(this.toSvgPoint(event));
    if (index !== null) {
      this.emitCategoryClick(index);
    }
  }

  private emitCategoryClick(index: number) {
    this.categoryClick.emit({ index, category: this.categories()[index] });
  }

  /** Arrow keys move through the categories of bar charts, Enter / Space click them. */
  protected onKeyDown(event: KeyboardEvent) {
    const focused = this.chartService.focusedCategory();
    switch (event.key) {
      case 'ArrowRight':
        this.chartService.moveFocus(1);
        break;
      case 'ArrowLeft':
        this.chartService.moveFocus(-1);
        break;
      case 'Home':
        this.chartService.focusCategory(0);
        break;
      case 'End':
        this.chartService.focusCategory(this.categories().length - 1);
        break;
      case 'Enter':
      case ' ':
        if (focused !== null) {
          this.emitCategoryClick(focused);
        }
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onBlur() {
    this.chartService.focusedCategory.set(null);
  }

  protected onMouseLeave() {
    this.chartService.pointerLeave();
  }

  /** Mouse position relative to the SVG element. */
  private toSvgPoint(event: MouseEvent): Point {
    const rect = (event.currentTarget as Element).getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
