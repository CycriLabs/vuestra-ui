import { Directive } from '@angular/core';

/**
 * The label for a `vx-form-field`.
 */
@Directive({
  selector: '[vx-label],[vxLabel]',
  host: {
    class: 'text-sm leading-none font-medium select-none',
  },
})
export class Label {}
