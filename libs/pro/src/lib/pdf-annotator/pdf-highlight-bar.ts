import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { HIGHLIGHTER_COLORS } from '../ink/ink-preferences';
import { PdfHighlight } from './pdf-types';

/**
 * Edits a highlight: color, comment and removal.
 */
@Component({
  selector: 'vp-pdf-highlight-bar',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'pdfAnnotator'">
      <div class="flex items-center gap-1.5">
        @for (color of colors; track color) {
          <button
            class="size-5 rounded-full border-2"
            type="button"
            [attr.aria-label]="color"
            [class.border-foreground]="highlight().color === color"
            [class.border-transparent]="highlight().color !== color"
            [style.background]="color"
            (click)="changed.emit({ color })"
          ></button>
        }
        <span class="grow"></span>
        <button
          size="icon-xs"
          variant="none"
          vxButton
          [attr.aria-label]="t('delete-highlight')"
          (click)="remove.emit()"
        >
          <vx-icon size="s">delete</vx-icon>
        </button>
        <button
          size="icon-xs"
          variant="none"
          vxButton
          [attr.aria-label]="t('close')"
          (click)="closed.emit()"
        >
          <vx-icon size="s">close</vx-icon>
        </button>
      </div>
      <textarea
        #comment
        class="bg-background mt-2 block w-full resize-y rounded-md border p-2 text-sm"
        rows="3"
        [placeholder]="t('comment-placeholder')"
        [value]="highlight().comment"
        (blur)="changed.emit({ comment: comment.value })"
        (keydown.control.enter)="comment.blur()"
        (keydown.escape)="closed.emit()"
      ></textarea>
    </ng-container>
  `,
  host: {
    class:
      'bg-card text-card-foreground absolute z-30 block w-64 rounded-lg border p-2 shadow-lg',
    '(pointerdown)': '$event.stopPropagation()',
    '(click)': '$event.stopPropagation()',
  },
})
export class VpPdfHighlightBar {
  readonly highlight = input.required<PdfHighlight>();

  readonly changed = output<Partial<Pick<PdfHighlight, 'color' | 'comment'>>>();
  readonly remove = output<void>();
  readonly closed = output<void>();

  protected readonly colors = HIGHLIGHTER_COLORS;
}
