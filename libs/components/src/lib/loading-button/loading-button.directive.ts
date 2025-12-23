import {
  afterNextRender,
  booleanAttribute,
  Directive,
  effect,
  inject,
  Injector,
  input,
  Renderer2,
  untracked,
} from '@angular/core';
import { Button } from '../button';

@Directive({
  selector: `button[eamx-button][loading], button[eamxButton][loading]`,
})
export class LoadingButtonDirective {
  readonly loading = input(false, { transform: booleanAttribute });

  private readonly button = inject(Button, { optional: true });
  private readonly renderer = inject(Renderer2);
  private readonly injector = inject(Injector);

  constructor() {
    // Defer DOM manipulation until after hydration
    afterNextRender(() => {
      // Set initial state
      this.setState(untracked(this.loading));

      // Then watch for changes - pass injector for context
      effect(
        () => {
          this.setState(this.loading());
        },
        { injector: this.injector }
      );
    });
  }

  private setState(isLoading: boolean) {
    if (!this.button) {
      return;
    }

    const nativeElement = this.button.elementRef.nativeElement;
    this.button.disabled.set(isLoading);
    if (isLoading) {
      // Remove any existing spinner first
      const existingSpinner = nativeElement.querySelector(
        '[data-loading-spinner]'
      );
      if (existingSpinner) {
        this.renderer.removeChild(nativeElement, existingSpinner);
      }

      // Create spinner element
      const spinner = this.createSpinnerElement();

      // Prepend spinner at the beginning
      const firstChild = nativeElement.firstChild;
      if (firstChild) {
        this.renderer.insertBefore(nativeElement, spinner, firstChild);
      } else {
        this.renderer.appendChild(nativeElement, spinner);
      }
    } else {
      // Remove spinner
      const spinner = nativeElement.querySelector('[data-loading-spinner]');
      if (spinner) {
        this.renderer.removeChild(nativeElement, spinner);
      }
    }
  }

  private createSpinnerElement() {
    const svgNS = 'http://www.w3.org/2000/svg';

    const spinner = this.renderer.createElement('svg', svgNS);
    spinner.setAttribute('class', 'mr-3 -ml-1 size-5 animate-spin');
    spinner.setAttribute('viewBox', '0 0 24 24');
    spinner.setAttribute('fill', 'none');
    spinner.setAttribute('data-loading-spinner', 'true');

    const circle = this.renderer.createElement('circle', svgNS);
    circle.setAttribute('class', 'opacity-25');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    circle.setAttribute('stroke', 'currentColor');
    circle.setAttribute('stroke-width', '4');

    const path = this.renderer.createElement('path', svgNS);
    path.setAttribute('class', 'opacity-75');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute(
      'd',
      'M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
    );

    this.renderer.appendChild(spinner, circle);
    this.renderer.appendChild(spinner, path);

    return spinner;
  }
}
