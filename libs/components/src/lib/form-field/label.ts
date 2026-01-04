import { Directive } from '@angular/core';

/**
 * The label for a `eamx-form-field`.
 */
@Directive({
  selector: '[eamx-label],[eamxLabel]',
  host: {
    class: 'text-sm leading-none font-medium select-none',
  },
})
export class Label {}
