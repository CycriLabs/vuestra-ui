import { _IdGenerator } from '@angular/cdk/a11y';
import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { Directive, ElementRef, inject, input } from '@angular/core';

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
@Directive({
  selector: '[vx-dialog-title], [vxDialogTitle]',
  host: {
    class: 'vx-dialog-title',
    '[id]': 'id()',
  },
})
export class DialogTitle extends DialogLayoutSection {
  readonly id = input<string>(inject(_IdGenerator).getId('vx-dialog-title-'));
}

/**
 * Scrollable content container of a dialog.
 */
@Directive({
  selector: `[vx-dialog-content], vx-dialog-content, [vxDialogContent]`,
  host: { class: 'vx-dialog-content' },
  hostDirectives: [CdkScrollable],
})
export class DialogContent {}

/**
 * Container for the bottom action buttons in a dialog.
 * Stays fixed to the bottom when scrolling.
 */
@Directive({
  selector: `[vx-dialog-actions], vx-dialog-actions, [vxDialogActions]`,
  host: {
    class: 'vx-dialog-actions flex items-center gap-2',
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
