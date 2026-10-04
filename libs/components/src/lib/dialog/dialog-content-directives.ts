import { _IdGenerator } from '@angular/cdk/a11y';
import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { Component, Directive, ElementRef, inject, input } from '@angular/core';
import { Icon } from '../icon';

@Directive()
export abstract class DialogLayoutSection {
  protected readonly dialogRef = inject<DialogRef<unknown>>(DialogRef, {
    optional: true,
  });
  protected readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly dialog = inject(Dialog);
}

/**
 * Title of a dialog element. Stays fixed to the top of the dialog when scrolling.
 */
@Component({
  // attribute selector, so that it can be applied to headings like `h1`
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[eamx-dialog-title], [eamxDialogTitle]',
  imports: [Icon],
  template: `
    @if (icon()) {
      <span
        aria-hidden="true"
        class="bg-primary/10 text-primary inline-flex size-9 shrink-0 items-center justify-center rounded-lg"
      >
        <eamx-icon>{{ icon() }}</eamx-icon>
      </span>
    }
    <span class="min-w-0 grow">
      <ng-content />
    </span>
  `,
  host: {
    class:
      'eamx-dialog-title bg-background sticky top-0 z-10 flex items-center gap-3 border-b px-6 py-4 text-lg leading-tight font-semibold',
    '[id]': 'id()',
  },
})
export class DialogTitle extends DialogLayoutSection {
  readonly id = input<string>(inject(_IdGenerator).getId('eamx-dialog-title-'));
  /**
   * Optional icon shown in front of the title.
   */
  readonly icon = input<string>();
}

/**
 * Scrollable content container of a dialog.
 */
@Directive({
  selector: `[eamx-dialog-content], eamx-dialog-content, [eamxDialogContent]`,
  host: { class: 'eamx-dialog-content block px-6 py-5' },
  hostDirectives: [CdkScrollable],
})
export class DialogContent {}

/**
 * Container for the bottom action buttons in a dialog.
 * Stays fixed to the bottom when scrolling.
 */
@Directive({
  selector: `[eamx-dialog-actions], eamx-dialog-actions, [eamxDialogActions]`,
  host: {
    class:
      'eamx-dialog-actions bg-muted sticky bottom-0 z-10 flex items-center gap-2 border-t px-6 py-3',
    '[class.justify-start]': 'align() === "start"',
    '[class.justify-center]': 'align() === "center"',
    '[class.justify-end]': 'align() === "end"',
  },
})
export class DialogActions extends DialogLayoutSection {
  /**
   * Horizontal alignment of action buttons.
   */
  readonly align = input<'start' | 'center' | 'end'>('start');
}
