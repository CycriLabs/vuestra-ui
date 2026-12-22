import { _IdGenerator } from '@angular/cdk/a11y';
import { Directive, ElementRef, inject, input } from '@angular/core';

/**
 * The label for a `vx-form-field`.
 *
 * Native `<label for>` only activates labelable elements (inputs, buttons, …).
 * For custom controls like `vx-select`, whose `id` sits on a non-labelable
 * element, a click on the label is forwarded as focus and click to the control,
 * and the form field hands the label's `id` to the control to be named by it.
 *
 * Inside a form field with a required control, an asterisk is appended. It is
 * hidden from screen readers; the control itself is announced as required.
 * The asterisk is positioned absolutely at its static position, i.e. right
 * after the last word, also when the text wraps. Being out of flow, it lets
 * the trailing whitespace of label text wrapped in the template collapse at
 * the line end instead of leaving a gap. The label is its containing block,
 * so the asterisk moves with it in scroll containers, and `inline-block`, so
 * the asterisk aligns with the label's own lines instead of the parent's
 * taller ones; `align-text-top` keeps the field height of an inline label.
 */
@Directive({
  selector: '[vx-label],[vxLabel]',
  host: {
    class:
      'group-data-invalid/form-field:text-destructive group-data-required/form-field:after:text-destructive text-sm leading-none font-medium select-none group-data-required/form-field:relative group-data-required/form-field:inline-block group-data-required/form-field:align-text-top group-data-required/form-field:after:absolute group-data-required/form-field:after:ms-0.5 group-data-required/form-field:after:content-["*"_/_""]',
    '[id]': 'id()',
    '(click)': 'onClick($event)',
  },
})
export class Label {
  readonly id = input<string>(inject(_IdGenerator).getId('vx-label-'));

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
