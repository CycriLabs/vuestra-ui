import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';
import { Icon } from '../icon';
import { Tooltip } from '../tooltip';
import { CanvasItemColor } from './canvas-types';
import { CANVAS_COLORS, swatchColor } from './canvas-colors';

/** Actions for the current selection, floating above it. */
@Component({
  selector: 'canvas-context-bar',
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
            [eamxTooltip]="t('color-' + color)"
            [style.background]="swatch(color)"
            (click)="colorChange.emit(color)"
          >
            @if (color === 'none') {
              <eamx-icon size="xs">format_color_reset</eamx-icon>
            }
          </button>
        }
        <span class="bg-border mx-1 h-5 w-px"></span>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('font-smaller')"
          [eamxTooltip]="t('font-smaller')"
          (click)="fontSize.emit(-2)"
        >
          <eamx-icon size="s">text_decrease</eamx-icon>
        </button>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('font-larger')"
          [eamxTooltip]="t('font-larger')"
          (click)="fontSize.emit(2)"
        >
          <eamx-icon size="s">text_increase</eamx-icon>
        </button>
        <span class="bg-border mx-1 h-5 w-px"></span>
      }
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('bring-to-front')"
        [eamxTooltip]="t('bring-to-front')"
        (click)="front.emit()"
      >
        <eamx-icon size="s">flip_to_front</eamx-icon>
      </button>
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('send-to-back')"
        [eamxTooltip]="t('send-to-back')"
        (click)="back.emit()"
      >
        <eamx-icon size="s">flip_to_back</eamx-icon>
      </button>
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('duplicate')"
        [eamxTooltip]="t('duplicate') + ' (Ctrl+D)'"
        (click)="duplicate.emit()"
      >
        <eamx-icon size="s">content_copy</eamx-icon>
      </button>
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('delete')"
        [eamxTooltip]="t('delete') + ' (Del)'"
        (click)="deleteSelection.emit()"
      >
        <eamx-icon size="s">delete</eamx-icon>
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
export class CanvasContextBar {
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
