import {
  Directive,
  HostListener,
  input,
  OnDestroy,
  OnInit,
  output,
} from '@angular/core';
import { debounceTime, Subject, Subscription } from 'rxjs';

@Directive({ selector: '[eamxDebounceClick]' })
export class DebounceClickDirective implements OnInit, OnDestroy {
  readonly debounceTime = input(500);

  readonly debounceClick = output<MouseEvent>();

  private readonly _clicks$ = new Subject<MouseEvent>();
  private subscription = Subscription.EMPTY;

  ngOnInit() {
    this.subscription = this._clicks$
      .pipe(debounceTime(this.debounceTime()))
      .subscribe(e => this.debounceClick.emit(e));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  @HostListener('click', ['$event'])
  clickEvent(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this._clicks$.next(event);
  }
}
