import { AfterViewInit, Directive, ElementRef } from '@angular/core';

@Directive({ selector: 'input[eamxAutofocus]' })
export class AutofocusDirective implements AfterViewInit {
  constructor(private readonly elementRef: ElementRef<HTMLInputElement>) {}

  ngAfterViewInit(): void {
    this.elementRef.nativeElement.focus();
  }
}
