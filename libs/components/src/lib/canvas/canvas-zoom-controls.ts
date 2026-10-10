import { Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';
import { Icon } from '../icon';
import { Tooltip } from '../tooltip';

/** Zoom buttons in the bottom right corner. */
@Component({
  selector: 'canvas-zoom-controls',
  imports: [TranslocoDirective, Button, Icon, Tooltip],
  template: `
    <ng-container *transloco="let t; prefix: 'canvas'">
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('zoom-out')"
        [eamxTooltip]="t('zoom-out')"
        (click)="zoomOut.emit()"
      >
        <eamx-icon size="s">remove</eamx-icon>
      </button>
      <button
        class="min-w-14 tabular-nums"
        eamxButton
        size="sm"
        variant="none"
        [attr.aria-label]="t('zoom-reset')"
        [eamxTooltip]="t('zoom-reset')"
        (click)="resetZoom.emit()"
      >
        {{ percent() }}%
      </button>
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('zoom-in')"
        [eamxTooltip]="t('zoom-in')"
        (click)="zoomIn.emit()"
      >
        <eamx-icon size="s">add</eamx-icon>
      </button>
      <span class="bg-border mx-1 h-5 w-px"></span>
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('fit')"
        [eamxTooltip]="t('fit') + ' (Shift+1)'"
        (click)="fit.emit()"
      >
        <eamx-icon size="s">fit_screen</eamx-icon>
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
export class CanvasZoomControls {
  readonly zoom = input.required<number>();

  readonly zoomIn = output<void>();
  readonly zoomOut = output<void>();
  readonly resetZoom = output<void>();
  readonly fit = output<void>();

  protected readonly percent = computed(() => Math.round(this.zoom() * 100));
}
