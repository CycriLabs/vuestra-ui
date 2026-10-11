import { Component, effect, inject, signal } from '@angular/core';
import { TranslocoDatePipe } from '@eam-js/core/l10n';
import { ScaledDataPoint } from './chart-data';
import { ChartService } from './chart.service';

@Component({
  selector: 'g[eamcChartDataPointHighlight]',
  imports: [TranslocoDatePipe],
  template: ` <!-- Tooltip -->
    @if (highlightedPoint(); as highlightedPoint) {
      <svg:circle
        fill="#ff6b6b"
        r="3"
        stroke="#ff6b6b"
        stroke-width="2"
        [attr.cx]="highlightedPoint.x"
        [attr.cy]="highlightedPoint.y"
      />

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
          fill="white"
          height="50"
          rx="5"
          ry="5"
          stroke="#3498db"
          stroke-width="1"
          width="150"
          x="0"
          y="0"
        />
        <svg:text font-size="12" font-weight="bold" x="10" y="20">
          X:
          {{
            highlightedPoint.origin.x
              | translocoDate: { dateStyle: 'medium', timeStyle: 'short' }
          }}
        </svg:text>
        <svg:text font-size="12" x="10" y="40">
          Y: {{ highlightedPoint.origin.y }}
        </svg:text>
      </svg:g>
    }`,
})
export class ChartDataPointHighlightComponent {
  private readonly chartService = inject(ChartService);

  mousePosition = this.chartService.mousePosition;
  readonly highlightedPoint = signal<ScaledDataPoint | null>(null);

  constructor() {
    effect(() => {
      if (this.chartService.mouseMove()) {
        this.findClosestDataPoint();
      }
    });
    effect(() => {
      if (this.chartService.mouseLeave()) {
        this.highlightedPoint.set(null);
      }
    });
  }

  private findClosestDataPoint() {
    // Only find closest point if mouse is within chart area
    if (!this.chartService.isMouseOverChart()) {
      this.highlightedPoint.set(null);
      return;
    }

    const { x } = this.chartService.mousePosition();

    // Find the closest point
    let closestPoint: ScaledDataPoint | null = null;
    let minDistance = Infinity;

    this.chartService.scaledPoints().forEach(point => {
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
