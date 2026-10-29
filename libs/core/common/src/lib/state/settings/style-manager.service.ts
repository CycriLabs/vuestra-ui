import { DOCUMENT, inject, Service } from '@angular/core';

@Service()
export class StyleManager {
  private readonly document = inject(DOCUMENT);

  toggleRtl(value: boolean) {
    const htmlElement = this.document.documentElement;

    if (value) {
      htmlElement.setAttribute('dir', 'rtl');
    } else {
      htmlElement.removeAttribute('dir');
    }
  }
}
