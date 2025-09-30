import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  selector: 'g[eamcChartCrosshair]',
  template: `
    @if (showCrosshair()) {
      <!-- Horizontal line -->
      <svg:line
        stroke="rgba(80, 80, 80, 0.6)"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.x1]="0"
        [attr.x2]="width()"
        [attr.y1]="mousePosition().y"
        [attr.y2]="mousePosition().y"
      />
      <!-- Vertical line -->
      <svg:line
        stroke="rgba(80, 80, 80, 0.6)"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.x1]="mousePosition().x"
        [attr.x2]="mousePosition().x"
        [attr.y1]="0"
        [attr.y2]="height()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartCrosshairComponent {
  private readonly chartService = inject(ChartService);

  width = this.chartService.width;
  height = this.chartService.height;
  mousePosition = this.chartService.mousePosition;

  readonly showCrosshair = signal(false);

  constructor() {
    effect(() => {
      if (this.chartService.mouseEnter()) {
        this.showCrosshair.set(true);
      }
    });
    effect(() => {
      if (this.chartService.mouseLeave()) {
        this.showCrosshair.set(false);
      }
    });
  }
}
