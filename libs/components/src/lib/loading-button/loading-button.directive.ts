import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Directive, Input, Renderer2 } from '@angular/core';
import { MatButton } from '@angular/material/button';

const LOADING_CLASS = 'eamx-loading-button';

@Directive({
  standalone: true,
  selector: `button[mat-button][loading],
    button[mat-raised-button][loading],
    button[mat-stroked-button][loading]`,
})
export class LoadingButtonDirective {
  @Input() set loading(value: boolean | null) {
    this._setState(coerceBooleanProperty(value));
  }

  constructor(
    private readonly matButton: MatButton,
    private readonly renderer: Renderer2
  ) {}

  private _setState(isLoading: boolean) {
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
