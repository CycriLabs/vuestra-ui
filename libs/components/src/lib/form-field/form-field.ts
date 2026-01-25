import {
  AfterContentChecked,
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  ViewEncapsulation,
} from '@angular/core';
import { cva } from '../core';
import { FormFieldControl } from './form-field-control';

export const formFieldVariants = cva('relative block space-y-2', {
  variants: {},
  defaultVariants: {},
});

export function getMatFormFieldMissingControlError(): Error {
  return Error('eamx-form-field must contain a FormFieldControl.');
}

@Component({
  selector: 'eamx-form-field',
  template: `
    <ng-content />

    @switch (_hasDisplayedMessage()) {
      @case ('error') {
        <ng-content select="eamx-error" />
      }
      @default {
        <ng-content select="eamx-hint" />
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
  },
})
export class UIFormField implements AfterContentInit, AfterContentChecked {
  public readonly control = contentChild(FormFieldControl);
  public readonly errorChildren = contentChildren(Error);

  protected readonly _hasDisplayedMessage = computed<'error' | 'hint'>(() =>
    this.errorChildren() &&
    this.errorChildren().length > 0 &&
    this.control()?.errorState()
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
