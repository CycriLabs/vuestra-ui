import { Highlightable } from '@angular/cdk/a11y';
import {
  Directive,
  ElementRef,
  inject,
  Input,
  input,
  signal,
} from '@angular/core';
import type { SearchResult } from './models';

@Directive({
  selector: '[commandSearchItem]',
  host: {
    '[class.active]': 'isActive',
  },
})
export class CommandSearchItemDirective implements Highlightable {
  item = input<SearchResult | undefined>(undefined);
  @Input() disabled = false;

  private readonly elementRef = inject(ElementRef<HTMLLIElement>);

  private _isActive = signal(false);

  protected get isActive() {
    return this._isActive();
  }

  setActiveStyles(): void {
    this._isActive.set(true);
  }

  setInactiveStyles(): void {
    this._isActive.set(false);
  }

  getLabel(): string {
    if (!this.item()?.title) {
      return '';
    }
    const { title } = this.item()!;
    return title;
  }

  scrollIntoView(): void {
    this.elementRef?.nativeElement.scrollIntoView({ block: 'nearest' });
  }
}
