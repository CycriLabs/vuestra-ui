import { Directive, input } from '@angular/core';

/**
 * Single error message to be shown underneath the form-field.
 */
@Directive({
  selector: 'vx-error, [vx-error], [vxError]',
  host: {
    class: 'text-destructive block text-sm font-medium',
    '[id]': 'id()',
  },
})
export class VxError {
  readonly id = input<string>();
}
