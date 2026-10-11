import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: 'input[vxAutofocus]' })
export class AutofocusDirective implements AfterViewInit {
  readonly elementRef = inject(ElementRef<HTMLInputElement>);

  ngAfterViewInit(): void {
    this.elementRef.nativeElement.focus();
  }
}
