import { computed, Directive, inject, signal } from '@angular/core';
import { FORM_FIELD } from '@angular/forms/signals';

/**
 * Base class for controls that can be placed inside an `vx-form-field`.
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
   * ID of the label of the surrounding form field, set by the form field. For
   * `aria-labelledby` of controls that a native `<label for>` can't label,
   * e.g. a `div` with the role `combobox`.
   */
  public readonly labelId = signal<string | null>(null);

  /**
   * Whether the bound field is required, i.e. has an active `required()` rule.
   */
  public readonly fieldRequired = computed(
    () => !!this.formField?.state().required()
  );

  /**
   * Whether the control is in an error state, i.e. it is invalid and has been
   * touched (by blurring it or submitting the form).
   */
  public readonly errorState = computed(() => {
    const state = this.formField?.state();
    return !!state && state.invalid() && state.touched();
  });
}
