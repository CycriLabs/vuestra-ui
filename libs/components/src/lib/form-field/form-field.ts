import {
  AfterContentChecked,
  AfterContentInit,
  Component,
  computed,
  contentChild,
  contentChildren,
} from '@angular/core';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { cva } from '../core';
import { EamxError } from './error';
import { errorTranslation } from './error-message';
import { FormFieldControl } from './form-field-control';

export const formFieldVariants = cva(
  'group/form-field relative block space-y-2',
  {
    variants: {},
    defaultVariants: {},
  }
);

export function getMatFormFieldMissingControlError(): Error {
  return Error('eamx-form-field must contain a FormFieldControl.');
}

@Component({
  selector: 'eamx-form-field',
  imports: [EamxError, TranslocoPipe],
  template: `
    <ng-content />

    @switch (_hasDisplayedMessage()) {
      @case ('error') {
        <ng-content select="eamx-error" />
      }
      @case ('generic-error') {
        @if (firstError()?.message; as message) {
          <eamx-error>{{ message }}</eamx-error>
        } @else if (errorMessage(); as message) {
          <eamx-error>{{ message.key | transloco: message.params }}</eamx-error>
        }
      }
      @default {
        <ng-content select="eamx-hint" />
      }
    }
  `,
  host: {
    '[class]': 'computedClass()',
    '[attr.data-invalid]': 'control()?.errorState() || null',
  },
})
export class UIFormField implements AfterContentInit, AfterContentChecked {
  public readonly control = contentChild(FormFieldControl);
  public readonly errorChildren = contentChildren(EamxError);

  /**
   * The first validation error of the control. Shown with its own `message`,
   * or with a generic translated message, unless an `eamx-error` is projected.
   */
  protected readonly firstError = computed(
    () => this.control()?.formField?.state().errors()[0]
  );

  protected readonly errorMessage = computed(() => {
    const error = this.firstError();
    return error ? errorTranslation(error) : undefined;
  });

  protected readonly _hasDisplayedMessage = computed<
    'error' | 'generic-error' | 'hint'
  >(() => {
    if (!this.control()?.errorState()) {
      return 'hint';
    }
    return this.errorChildren().length > 0 ? 'error' : 'generic-error';
  });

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
