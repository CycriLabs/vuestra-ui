import {
  afterRenderEffect,
  computed,
  ElementRef,
  Signal,
  untracked,
} from '@angular/core';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { QUERY_PARAM_SESSION } from '../model/route-params';

/**
 * The session that is open beside the list, kept in the URL. Returns the focus
 * to the button of its row when the sidebar closes. Call in an injection
 * context.
 *
 * @param buttons the buttons of the rows, with the ID in `data-session-id`
 */
export function openSession(
  buttons: Signal<readonly ElementRef<HTMLElement>[]>
) {
  const param = linkedQueryParam<string>(QUERY_PARAM_SESSION);
  const id = computed(() => param() || null);
  let previous: string | null = null;

  afterRenderEffect(() => {
    const closed = id() ? null : previous;
    previous = id();
    if (closed) {
      untracked(buttons)
        .find(button => button.nativeElement.dataset['sessionId'] === closed)
        ?.nativeElement.focus();
    }
  });

  return {
    /** ID of the open session, `null` while the sidebar is closed. */
    id,
    open: (sessionId: string) => param.set(sessionId),
    close: () => param.set(null),
  };
}
