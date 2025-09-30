import { Highlightable } from '@angular/cdk/a11y';
import { Directive, ElementRef, inject, input, signal } from '@angular/core';
import type { SearchResult } from './models';

@Directive({
  selector: '[commandSearchItem]',
  host: {
    '[class.active]': 'isActive()',
  },
})
export class CommandSearchItemDirective implements Highlightable {
  readonly item = input<SearchResult | undefined>(undefined);

  private readonly elementRef = inject(ElementRef<HTMLLIElement>);

  protected readonly isActive = signal(false);

  setActiveStyles(): void {
    this.isActive.set(true);
  }

  setInactiveStyles(): void {
    this.isActive.set(false);
  }

  getLabel(): string {
    const item = this.item();
    if (!item?.title) {
      return '';
    }
    const { title } = item;
    return title;
  }

  scrollIntoView(): void {
    this.elementRef?.nativeElement.scrollIntoView({ block: 'nearest' });
  }
}
