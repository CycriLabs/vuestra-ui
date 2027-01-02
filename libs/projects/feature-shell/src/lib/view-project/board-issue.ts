import {
  afterRenderEffect,
  computed,
  inject,
  Signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { AuthService } from '@vuestra/core/auth';
import { IssueCard } from '@vuestra/projects/ui';
import { Observable } from 'rxjs';

const PARAM = 'issue';

/** A board that asks before it loses an unsaved text of its open issue. */
interface IssueBoard {
  confirmLeave(): Observable<boolean>;
}

/**
 * Lets a board ask before its open issue is left: for another issue, without
 * one, or for another page, also with the back button of the browser. Other
 * parameters, such as filters, keep the issue open and do not ask.
 */
export const issueBoardGuard = {
  runGuardsAndResolvers: (from, to) =>
    from.queryParamMap.get(PARAM) !== to.queryParamMap.get(PARAM),
  canDeactivate: [
    // after a sign-out in another tab, nothing can be saved any more
    (board: IssueBoard) =>
      !inject(AuthService).isAuthenticated() || board.confirmLeave(),
  ],
} satisfies Partial<Route>;

/**
 * The issue that is open in the sidebar of a board, kept in the URL. Returns
 * the focus to the card of the issue when the sidebar closes. The issue only
 * changes once the guard of the route allows it. Call in an injection context.
 *
 * @param cards the cards of the board
 */
export function boardIssue(cards: Signal<readonly IssueCard[]>) {
  const router = inject(Router);
  // not a `linkedQueryParam`, which changes before the guard is asked
  const params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  const key = computed(() => params().get(PARAM) || null);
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

  function navigate(issue: string | null) {
    router.navigate([], {
      queryParams: { [PARAM]: issue },
      queryParamsHandling: 'merge',
    });
  }

  return {
    /** Key of the open issue, `null` while the sidebar is closed. */
    key,
    open: (businessId: string) => navigate(businessId),
    close: () => navigate(null),
  };
}
