import { Directive } from '@angular/core';

/**
 * The label for a `eamx-form-field`.
 */
@Directive({
  selector: '[eamx-label],[eamxLabel]',
  host: {
    class:
      'group-data-invalid/form-field:text-error text-sm leading-none font-medium select-none',
  },
})
export class Label {}
