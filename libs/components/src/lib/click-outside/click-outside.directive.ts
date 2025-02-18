import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, inject, input, output } from '@angular/core';

/*
 * This directive is used to detect clicks outside the element.
 *
 * Example:
 * <div (clickOutside)="close()"></div>
 *
 */
@Directive({
  selector: '[clickOutside]',
  standalone: true,
  host: {
    '(document:click)': 'onClick($event)',
  },
})
export class ClickOutsideDirective {
  public clickOutsideIgnore = input<string[]>([]);

  public readonly clickOutside = output<void>();

  private readonly document = inject(DOCUMENT);
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  onClick($event: PointerEvent): void {
    if (
      !this.elementRef.nativeElement.contains($event.target) &&
      !this.wasClickedOnIgnoredElement($event)
    ) {
      this.clickOutside.emit();
    }
  }

  private wasClickedOnIgnoredElement($event: PointerEvent): boolean {
    if (this.clickOutsideIgnore().length === 0) {
      return false;
    }

    return this.clickOutsideIgnore().some(elementId => {
      const element = this.document.getElementById(elementId);
      const target = $event.target as Node;
      const contains = element?.contains(target);
      return contains;
    });
  }
}
