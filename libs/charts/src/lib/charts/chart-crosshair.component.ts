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
        [attr.x1]="0"
        [attr.y1]="mousePosition().y"
        [attr.x2]="width()"
        [attr.y2]="mousePosition().y"
        stroke="rgba(80, 80, 80, 0.6)"
        stroke-width="1"
        stroke-dasharray="5,5"
      ></svg:line>
      <!-- Vertical line -->
      <svg:line
        [attr.x1]="mousePosition().x"
        [attr.y1]="0"
        [attr.x2]="mousePosition().x"
        [attr.y2]="height()"
        stroke="rgba(80, 80, 80, 0.6)"
        stroke-width="1"
        stroke-dasharray="5,5"
      ></svg:line>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartCrosshairComponent {
  #chartService = inject(ChartService);

  width = this.#chartService.width;
  height = this.#chartService.height;
  mousePosition = this.#chartService.mousePosition;

  showCrosshair = signal(false);

  constructor() {
    effect(() => {
      if (this.#chartService.mouseEnter()) {
        this.showCrosshair.set(true);
      }
    });
    effect(() => {
      if (this.#chartService.mouseLeave()) {
        this.showCrosshair.set(false);
      }
    });
  }
}
