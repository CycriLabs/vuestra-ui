import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { CanvasItemColor } from './canvas-types';
import { CANVAS_COLORS, swatchColor } from './canvas-colors';

/** Actions for the current selection, floating above it. */
@Component({
  selector: 'vp-canvas-context-bar',
  imports: [TranslocoDirective, Button, Icon, Tooltip],
  template: `
    <ng-container *transloco="let t; prefix: 'canvas'">
      @if (hasText()) {
        @for (color of colors; track color) {
          <button
            class="flex size-6 items-center justify-center rounded-full border"
            type="button"
            [attr.aria-label]="t('color-' + color)"
            [attr.aria-pressed]="color === activeColor()"
            [class.ring-2]="color === activeColor()"
            [class.ring-primary]="color === activeColor()"
            [style.background]="swatch(color)"
            [vxTooltip]="t('color-' + color)"
            (click)="colorChange.emit(color)"
          >
            @if (color === 'none') {
              <vx-icon size="xs">format_color_reset</vx-icon>
            }
          </button>
        }
        <span class="bg-border mx-1 h-5 w-px"></span>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('font-smaller')"
          [vxTooltip]="t('font-smaller')"
          (click)="fontSize.emit(-2)"
        >
          <vx-icon size="s">text_decrease</vx-icon>
        </button>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('font-larger')"
          [vxTooltip]="t('font-larger')"
          (click)="fontSize.emit(2)"
        >
          <vx-icon size="s">text_increase</vx-icon>
        </button>
        <span class="bg-border mx-1 h-5 w-px"></span>
      }
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('bring-to-front')"
        [vxTooltip]="t('bring-to-front')"
        (click)="front.emit()"
      >
        <vx-icon size="s">flip_to_front</vx-icon>
      </button>
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('send-to-back')"
        [vxTooltip]="t('send-to-back')"
        (click)="back.emit()"
      >
        <vx-icon size="s">flip_to_back</vx-icon>
      </button>
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('duplicate')"
        [vxTooltip]="t('duplicate') + ' (Ctrl+D)'"
        (click)="duplicate.emit()"
      >
        <vx-icon size="s">content_copy</vx-icon>
      </button>
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('delete')"
        [vxTooltip]="t('delete') + ' (Del)'"
        (click)="deleteSelection.emit()"
      >
        <vx-icon size="s">delete</vx-icon>
      </button>
    </ng-container>
  `,
  host: {
    class:
      'bg-card text-card-foreground absolute z-20 flex items-center gap-1 rounded-lg border p-1 shadow-md',
    '(pointerdown)': '$event.stopPropagation()',
    '(dblclick)': '$event.stopPropagation()',
  },
})
export class VpCanvasContextBar {
  readonly hasText = input(false);
  readonly activeColor = input<CanvasItemColor | null>(null);

  readonly colorChange = output<CanvasItemColor>();
  readonly fontSize = output<number>();
  readonly front = output<void>();
  readonly back = output<void>();
  readonly duplicate = output<void>();
  readonly deleteSelection = output<void>();

  protected readonly colors = CANVAS_COLORS;

  protected swatch(color: CanvasItemColor) {
    return swatchColor(color);
  }
}
