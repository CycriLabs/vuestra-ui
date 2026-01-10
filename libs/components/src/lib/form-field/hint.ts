import { Directive, input } from '@angular/core';

/**
 * Hint text to be shown underneath the form field control.
 */
@Directive({
  selector: 'eamx-hint, [eamx-hint], [eamxHint]',
  host: {
    class: 'eamx-text-muted-xs block',
    '[class.align-end]': 'align() === "end"',
    '[id]': 'id',
    // Remove align attribute to prevent it from interfering with layout.
    '[attr.align]': 'null',
  },
})
export class Hint {
  /**
   * Whether to align the hint label at the start or end of the line.
   */
  readonly align = input<'start' | 'end'>('start');

  /**
   * Unique ID for the hint. Used for the aria-describedby on the form field control.
   */
  readonly id = input<string>();
}
