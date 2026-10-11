import {
  AfterContentChecked,
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
} from '@angular/core';
import { cva } from '../core';
import { VxError } from './error';
import { FormFieldControl } from './form-field-control';

export const formFieldVariants = cva('relative block space-y-2', {
  variants: {},
  defaultVariants: {},
});

export function getMatFormFieldMissingControlError(): Error {
  return Error('vx-form-field must contain a FormFieldControl.');
}

@Component({
  selector: 'vx-form-field',
  template: `
    <ng-content />

    @switch (_hasDisplayedMessage()) {
      @case ('error') {
        <ng-content select="vx-error" />
      }
      @default {
        <ng-content select="vx-hint" />
      }
    }
  `,
  styles: [
    `
      :host:has(input.ng-invalid.ng-touched) {
        /* TODO: requires variable for error color */
        color: red;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
  },
})
export class UIFormField implements AfterContentInit, AfterContentChecked {
  public readonly control = contentChild(FormFieldControl);
  public readonly errorChildren = contentChildren(VxError);

  protected readonly _hasDisplayedMessage = computed<'error' | 'hint'>(() =>
    this.errorChildren() &&
    this.errorChildren().length > 0 &&
    this.control()?.ngControl?.invalid &&
    this.control()?.ngControl?.touched
      ? 'error'
      : 'hint'
  );

  protected readonly computedClass = computed(() => formFieldVariants());

  ngAfterContentInit() {
    this.assertFormFieldControl();
  }

  ngAfterContentChecked() {
    this.assertFormFieldControl();
  }

  private assertFormFieldControl() {
    if (!this.control() && (typeof ngDevMode === 'undefined' || ngDevMode)) {
      throw getMatFormFieldMissingControlError();
    }
  }
}
