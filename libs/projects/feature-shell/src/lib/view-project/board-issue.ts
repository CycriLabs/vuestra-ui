import { afterRenderEffect, computed, Signal, untracked } from '@angular/core';
import { IssueCard } from '@vuestra/projects/ui';
import { linkedQueryParam } from '@vuestra/utilities/inject';

/**
 * The issue that is open in the sidebar of a board, kept in the URL. Returns
 * the focus to the card of the issue when the sidebar closes. Call in an
 * injection context.
 *
 * @param cards the cards of the board
 */
export function boardIssue(cards: Signal<readonly IssueCard[]>) {
  const param = linkedQueryParam('issue');
  const key = computed(() => param() || null);
  let previous: string | null = null;

  afterRenderEffect(() => {
    const closed = key() ? null : previous;
    previous = key();
    if (closed) {
      untracked(() =>
        cards()
          .find(card => card.issue().businessId === closed)
          ?.focus()
      );
    }
  });

  return {
    /** Key of the open issue, `null` while the sidebar is closed. */
    key,
    open: (businessId: string) => param.set(businessId),
    close: () => param.set(null),
  };
}
