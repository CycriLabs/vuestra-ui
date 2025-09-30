import {
  booleanAttribute,
  Directive,
  effect,
  inject,
  input,
  Renderer2,
} from '@angular/core';
import { MatButton } from '@angular/material/button';

const LOADING_CLASS = 'eamx-loading-button';

@Directive({
  selector: `button[mat-button][loading],
    button[mat-raised-button][loading],
    button[mat-stroked-button][loading]`,
})
export class LoadingButtonDirective {
  readonly loading = input(false, { transform: booleanAttribute });

  private readonly matButton = inject(MatButton);
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => {
      this.setState(this.loading());
    });
  }

  private setState(isLoading: boolean) {
    if (!this.matButton) {
      return;
    }
    const nativeElement = this.matButton._elementRef.nativeElement;
    this.matButton.disabled = isLoading;
    if (isLoading) {
      this.renderer.addClass(nativeElement, LOADING_CLASS);
    } else {
      this.renderer.removeClass(nativeElement, LOADING_CLASS);
    }
  }
}
