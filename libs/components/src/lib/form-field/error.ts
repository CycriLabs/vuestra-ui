import { Directive, input } from '@angular/core';

/**
 * Single error message to be shown underneath the form-field.
 */
@Directive({
  selector: 'eamx-error, [eamx-error], [eamxError]',
  host: {
    class: 'text-error block text-sm font-medium',
    '[id]': 'id()',
  },
})
export class EamxError {
  readonly id = input<string>();
}
