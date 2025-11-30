import {
  booleanAttribute,
  Directive,
  effect,
  inject,
  input,
  Renderer2,
} from '@angular/core';
import { Button } from '../button';

const LOADING_CLASS = 'eamx-loading-button';

@Directive({ selector: `button[eamx-button][loading]` })
export class LoadingButtonDirective {
  readonly loading = input(false, { transform: booleanAttribute });

  private readonly button = inject(Button, { optional: true });
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => {
      this.setState(this.loading());
    });
  }

  private setState(isLoading: boolean) {
    if (!this.button) {
      return;
    }

    const nativeElement = this.button.elementRef.nativeElement;
    this.button.disabled.set(isLoading);
    if (isLoading) {
      this.renderer.addClass(nativeElement, LOADING_CLASS);
    } else {
      this.renderer.removeClass(nativeElement, LOADING_CLASS);
    }
  }
}
