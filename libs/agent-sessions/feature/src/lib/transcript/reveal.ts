import {
  afterRenderEffect,
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/** Frames without a movement after which the place is final. */
const SETTLED_FRAMES = 40;
/** What a user does to read elsewhere, which must not be undone. */
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/**
 * Scrolls to the element, focuses it and keeps it in place while the content
 * around it is rendered and moves it, until nothing moves any more or the user
 * does something.
 */
@Directive({
  selector: '[reveal]',
  host: { '[attr.tabindex]': 'reveal() ? -1 : null' },
})
export class Reveal {
  readonly reveal = input(false, { transform: booleanAttribute });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    afterRenderEffect(onCleanup => {
      if (this.reveal()) {
        this.element.focus({ preventScroll: true });
        onCleanup(this.keepInPlace());
      }
    });
  }

  /** Returns a function that stops it. */
  private keepInPlace(): () => void {
    const stopped = new AbortController();
    const stop = () => stopped.abort();
    USER_EVENTS.forEach(event =>
      addEventListener(event, stop, {
        signal: stopped.signal,
        capture: true,
        passive: true,
      })
    );

    let top: number | undefined;
    let settled = 0;
    const scroll = () => {
      if (stopped.signal.aborted) {
        return;
      }
      const moved = this.element.getBoundingClientRect().top !== top;
      settled = moved ? 0 : settled + 1;
      if (settled > SETTLED_FRAMES) {
        stop();
        return;
      }
      if (moved) {
        this.element.scrollIntoView({ block: 'start', behavior: 'instant' });
        top = this.element.getBoundingClientRect().top;
      }
      requestAnimationFrame(scroll);
    };
    scroll();
    return stop;
  }
}
