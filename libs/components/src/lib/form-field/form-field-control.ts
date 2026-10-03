import { computed, Directive, inject } from '@angular/core';
import { FORM_FIELD } from '@angular/forms/signals';

/**
 * Base class for controls that can be placed inside an `eamx-form-field`.
 *
 * Reads the field state from the signal forms `[formField]` directive bound
 * to the same element.
 */
@Directive()
export class FormFieldControl {
  /**
   * The `[formField]` directive bound to this control, if any.
   */
  public readonly formField = inject(FORM_FIELD, {
    optional: true,
    self: true,
  });

  /**
   * Whether the control is in an error state, i.e. it is invalid and has been
   * touched (by blurring it or submitting the form).
   */
  public readonly errorState = computed(() => {
    const state = this.formField?.state();
    return !!state && state.invalid() && state.touched();
  });
}
