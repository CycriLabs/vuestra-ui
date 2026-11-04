import { Directive, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounce, Subject, timer } from 'rxjs';

@Directive({
  selector: '[vxDebounceClick]',
  host: {
    '(click)': 'onClick($event)',
  },
})
export class DebounceClickDirective {
  readonly debounceTime = input(500);
  readonly debounceClick = output<MouseEvent>();

  private readonly clicks$ = new Subject<MouseEvent>();

  constructor() {
    this.clicks$
      .pipe(
        // read per click: the input isn't set yet in the constructor
        debounce(() => timer(this.debounceTime())),
        takeUntilDestroyed()
      )
      .subscribe(event => this.debounceClick.emit(event));
  }

  protected onClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.clicks$.next(event);
  }
}
