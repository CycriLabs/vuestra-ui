import {
  AfterContentChecked,
  AfterContentInit,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  effect,
  input,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { cva } from '../core';
import { VxError } from './error';
import { errorTranslation } from './error-message';
import { FormFieldControl } from './form-field-control';
import { Label } from './label';

export const formFieldVariants = cva(
  'group/form-field relative block space-y-2',
  {
    variants: {},
    defaultVariants: {},
  }
);

export function getMatFormFieldMissingControlError(): Error {
  return Error('vx-form-field must contain a FormFieldControl.');
}

@Component({
  selector: 'vx-form-field',
  imports: [VxError, TranslocoPipe],
  template: `
    <ng-content />

    @switch (_hasDisplayedMessage()) {
      @case ('error') {
        <ng-content select="vx-error" />
      }
      @case ('generic-error') {
        @if (firstError()?.message; as message) {
          <vx-error>{{ message }}</vx-error>
        } @else if (errorMessage(); as message) {
          <vx-error>{{ message.key | transloco: message.params }}</vx-error>
        }
      }
      @default {
        <ng-content select="vx-hint" />
      }
    }
  `,
  host: {
    '[class]': 'computedClass()',
    '[attr.data-invalid]': 'control()?.errorState() || null',
    '[attr.data-required]': 'showRequiredMarker() || null',
  },
})
export class UIFormField implements AfterContentInit, AfterContentChecked {
  public readonly control = contentChild(FormFieldControl);
  private readonly label = contentChild(Label);
  public readonly errorChildren = contentChildren(VxError);

  /** Hides the required marker (`*`) of the label. */
  readonly hideRequiredMarker = input(false, { transform: booleanAttribute });

  /**
   * Whether the label shows the required marker: the bound field has an
   * active `required()` rule.
   */
  protected readonly showRequiredMarker = computed(
    () => !this.hideRequiredMarker() && !!this.control()?.fieldRequired()
  );

  /**
   * The first validation error of the control. Shown with its own `message`,
   * or with a generic translated message, unless an `vx-error` is projected.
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

  constructor() {
    effect(() => this.control()?.labelId.set(this.label()?.id() ?? null));
  }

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
