import { Directive, ElementRef, inject } from '@angular/core';

/**
 * The label for a `eamx-form-field`.
 *
 * Native `<label for>` only activates labelable elements (inputs, buttons, …).
 * For custom controls like `eamx-select`, whose `id` sits on a non-labelable
 * element, a click on the label is forwarded as focus and click to the control.
 */
@Directive({
  selector: '[eamx-label],[eamxLabel]',
  host: {
    class:
      'group-data-invalid/form-field:text-error text-sm leading-none font-medium select-none',
    '(click)': 'onClick($event)',
  },
})
export class Label {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  protected onClick(event: MouseEvent) {
    const id = this.element.nativeElement.getAttribute('for');
    const root = this.element.nativeElement.getRootNode() as
      | Document
      | ShadowRoot;
    const target = id ? root.getElementById(id) : null;
    if (!target || 'labels' in target) {
      return;
    }
    event.preventDefault();
    target.focus();
    target.click();
  }
}
