import { _IdGenerator } from '@angular/cdk/a11y';
import { CdkDialogContainer, Dialog, DialogRef } from '@angular/cdk/dialog';
import { CdkScrollable } from '@angular/cdk/scrolling';
import {
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  OnInit,
} from '@angular/core';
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
 * Title of a dialog element, which also names the dialog for screen readers.
 * Stays fixed to the top of the dialog when scrolling.
 */
@Component({
  // attribute selector, so that it can be applied to headings like `h1`
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[vx-dialog-title], [vxDialogTitle]',
  imports: [Icon],
  template: `
    @if (icon()) {
      <span
        aria-hidden="true"
        class="bg-primary/10 text-primary inline-flex size-9 shrink-0 items-center justify-center rounded-lg"
      >
        <vx-icon>{{ icon() }}</vx-icon>
      </span>
    }
    <span class="min-w-0 grow">
      <ng-content />
    </span>
  `,
  host: {
    class:
      'vx-dialog-title bg-(--dialog-background) sticky top-0 z-10 flex items-center gap-3 border-b px-6 py-4 text-lg leading-tight font-semibold',
    '[id]': 'id()',
  },
})
export class DialogTitle
  extends DialogLayoutSection
  implements OnInit, OnDestroy
{
  readonly id = input<string>(inject(_IdGenerator).getId('vx-dialog-title-'));
  /**
   * Optional icon shown in front of the title.
   */
  readonly icon = input<string>();

  private labelledContainer?: CdkDialogContainer;
  private labelId = '';

  ngOnInit() {
    const container = this.dialogRef?.containerInstance;
    if (!(container instanceof CdkDialogContainer)) {
      return;
    }
    this.labelledContainer = container;
    this.labelId = this.id();
    // the container has been checked already when its content is rendered
    Promise.resolve().then(() =>
      this.labelledContainer?._addAriaLabelledBy(this.labelId)
    );
  }

  ngOnDestroy() {
    this.labelledContainer?._removeAriaLabelledBy(this.labelId);
    this.labelledContainer = undefined;
  }
}

/**
 * Scrollable content container of a dialog.
 */
@Directive({
  selector: `[vx-dialog-content], vx-dialog-content, [vxDialogContent]`,
  host: { class: 'vx-dialog-content block px-6 py-5' },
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
    class:
      'vx-dialog-actions bg-(--dialog-footer-background) sticky bottom-0 z-10 flex items-center gap-2 border-t px-6 py-3',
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
