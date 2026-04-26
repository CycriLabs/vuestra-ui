import { Directive, inject, signal } from '@angular/core';
import { AbstractControl, NgControl } from '@angular/forms';

@Directive()
export class FormFieldControl {
  /**
   * Gets the AbstractControlDirective for this control.
   */
  public ngControl: NgControl | AbstractControl | null = inject(NgControl, {
    optional: true,
    self: true,
  });

  /**
   * Whether the control is in an error state.
   */
  public readonly errorState = signal(false);
}
