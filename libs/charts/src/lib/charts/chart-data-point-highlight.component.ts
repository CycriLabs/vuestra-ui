import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ScaledDataPoint } from './chart-data';
import { ChartService } from './chart.service';

@Component({
  imports: [DatePipe],
  selector: 'g[eamcChartDataPointHighlight]',
  template: ` <!-- Tooltip -->
    @if (highlightedPoint(); as highlightedPoint) {
      <svg:circle
        [attr.cx]="highlightedPoint.x"
        [attr.cy]="highlightedPoint.y"
        fill="#ff6b6b"
        stroke="#ff6b6b"
        stroke-width="2"
        r="3"
      ></svg:circle>

      <svg:g
        [attr.transform]="
          'translate(' +
          (mousePosition().x + 10) +
          ',' +
          (mousePosition().y - 10) +
          ')'
        "
      >
        <svg:rect
          x="0"
          y="0"
          width="150"
          height="50"
          rx="5"
          ry="5"
          fill="white"
          stroke="#3498db"
          stroke-width="1"
        ></svg:rect>
        <svg:text x="10" y="20" font-size="12" font-weight="bold">
          X: {{ highlightedPoint.origin.x | date }}
        </svg:text>
        <svg:text x="10" y="40" font-size="12">
          Y: {{ highlightedPoint.origin.y }}
        </svg:text>
      </svg:g>
    }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartDataPointHighlightComponent {
  #chartService = inject(ChartService);

  mousePosition = this.#chartService.mousePosition;
  highlightedPoint = signal<ScaledDataPoint | null>(null);

  constructor() {
    effect(() => {
      if (this.#chartService.mouseMove()) {
        this.#findClosestDataPoint();
      }
    });
    effect(() => {
      if (this.#chartService.mouseLeave()) {
        this.highlightedPoint.set(null);
      }
    });
  }

  #findClosestDataPoint() {
    // Only find closest point if mouse is within chart area
    if (!this.#chartService.isMouseOverChart()) {
      this.highlightedPoint.set(null);
      return;
    }

    const { x } = this.#chartService.mousePosition();

    // Find the closest point
    let closestPoint: ScaledDataPoint | null = null;
    let minDistance = Infinity;

    this.#chartService.scaledPoints().forEach(point => {
      // Calculate distance
      const distance = Math.abs(point.x - x);

      // Update closest point if this is closer
      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = point;
      }
    });

    // Set highlighted point if close enough (adjust threshold as needed)
    this.highlightedPoint.set(minDistance < 5 ? closestPoint : null);
  }
}
