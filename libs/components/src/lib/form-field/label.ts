import { Directive, ElementRef, inject } from '@angular/core';

/**
 * The label for a `vx-form-field`.
 *
 * Native `<label for>` only activates labelable elements (inputs, buttons, …).
 * For custom controls like `vx-select`, whose `id` sits on a non-labelable
 * element, a click on the label is forwarded as focus and click to the control.
 *
 * Inside a form field with a required control, an asterisk is appended. It is
 * hidden from screen readers; the control itself is announced as required.
 * The label then becomes `inline-flex`, which drops the trailing whitespace of
 * label text that is wrapped in the template, so the asterisk sits right after
 * the text; `align-text-top` keeps the field height of an inline label.
 */
@Directive({
  selector: '[vx-label],[vxLabel]',
  host: {
    class:
      'group-data-invalid/form-field:text-destructive group-data-required/form-field:after:text-destructive text-sm leading-none font-medium select-none group-data-required/form-field:inline-flex group-data-required/form-field:align-text-top group-data-required/form-field:after:ms-0.5 group-data-required/form-field:after:content-["*"_/_""]',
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
