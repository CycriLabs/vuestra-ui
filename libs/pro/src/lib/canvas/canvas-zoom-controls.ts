import { Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';

/** Zoom buttons in the bottom right corner. */
@Component({
  selector: 'vp-canvas-zoom-controls',
  imports: [TranslocoDirective, Button, Icon, Tooltip],
  template: `
    <ng-container *transloco="let t; prefix: 'canvas'">
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('zoom-out')"
        [vxTooltip]="t('zoom-out')"
        (click)="zoomOut.emit()"
      >
        <vx-icon size="s">remove</vx-icon>
      </button>
      <button
        class="min-w-14 tabular-nums"
        size="sm"
        variant="none"
        vxButton
        [attr.aria-label]="t('zoom-reset')"
        [vxTooltip]="t('zoom-reset')"
        (click)="resetZoom.emit()"
      >
        {{ percent() }}%
      </button>
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('zoom-in')"
        [vxTooltip]="t('zoom-in')"
        (click)="zoomIn.emit()"
      >
        <vx-icon size="s">add</vx-icon>
      </button>
      <span class="bg-border mx-1 h-5 w-px"></span>
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('fit')"
        [vxTooltip]="t('fit') + ' (Shift+1)'"
        (click)="fit.emit()"
      >
        <vx-icon size="s">fit_screen</vx-icon>
      </button>
    </ng-container>
  `,
  host: {
    class:
      'bg-card text-card-foreground absolute right-3 bottom-3 z-20 flex items-center gap-0.5 rounded-lg border p-1 shadow-sm',
    '(pointerdown)': '$event.stopPropagation()',
    '(dblclick)': '$event.stopPropagation()',
    '(wheel)': '$event.stopPropagation()',
  },
})
export class VpCanvasZoomControls {
  readonly zoom = input.required<number>();

  readonly zoomIn = output<void>();
  readonly zoomOut = output<void>();
  readonly resetZoom = output<void>();
  readonly fit = output<void>();

  protected readonly percent = computed(() => Math.round(this.zoom() * 100));
}
