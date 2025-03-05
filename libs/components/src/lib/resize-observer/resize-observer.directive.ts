import {
  Directive,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  output,
} from '@angular/core';

export interface ResizedEvent {
  rect: DOMRectReadOnly;
}

@Directive({
  selector: '[eamxResizeObserver]',
})
export class ResizeObserverDirective implements OnInit, OnDestroy {
  element = inject(ElementRef);

  widthChanged = output<number>();
  heightChanged = output<number>();
  resized = output<ResizedEvent>();

  readonly #observer = new ResizeObserver(entries => this.observe(entries));

  public ngOnInit(): void {
    this.#observer.observe(this.element.nativeElement);
  }

  public ngOnDestroy(): void {
    this.#observer.disconnect();
  }

  private observe(entries: ResizeObserverEntry[]): void {
    const rect = entries[0].contentRect;

    this.resized.emit({ rect });
    this.widthChanged.emit(rect.width);
    this.heightChanged.emit(rect.height);
  }
}
