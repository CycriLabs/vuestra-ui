import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StyleManager {
  readonly #document = inject(DOCUMENT);

  setStyle(key: string, href: string): void {
    this.getLinkElementForKey(key).setAttribute('href', href);
  }

  removeStyle(key: string): void {
    const existingLinkElement = this.getExistingLinkElementByKey(key);
    if (existingLinkElement) {
      this.#document.head.removeChild(existingLinkElement);
    }
  }

  toggleRtl(value: boolean) {
    const htmlElement = this.#document.documentElement;

    if (value) {
      htmlElement.setAttribute('dir', 'rtl');
    } else {
      htmlElement.removeAttribute('dir');
    }
  }

  private getLinkElementForKey(key: string) {
    return (
      this.getExistingLinkElementByKey(key) ||
      this.createLinkElementWithKey(key)
    );
  }

  private createLinkElementWithKey(key: string) {
    const linkEl = this.#document.createElement('link');
    linkEl.setAttribute('rel', 'stylesheet');
    linkEl.classList.add(this.getClassNameForKey(key));
    this.#document.head.appendChild(linkEl);
    return linkEl;
  }

  private getExistingLinkElementByKey(key: string) {
    return this.#document.head.querySelector(
      `link[rel="stylesheet"].${this.getClassNameForKey(key)}`
    );
  }

  private getClassNameForKey(key: string) {
    return `style-manager-${key}`;
  }
}
