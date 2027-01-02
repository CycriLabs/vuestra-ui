import { inject } from '@angular/core';
import { AgentSessionsRepository } from '@vuestra/agent-sessions/data-access';
import { injectQuery } from '@vuestra/core/http';

/**
 * A session and the one that started it, for the page of the session and the
 * sidebar of the list. Call in an injection context.
 */
export function sessionQueries(sessionId: () => string) {
  const repository = inject(AgentSessionsRepository);

  const sessionQuery = injectQuery(() => repository.session(sessionId()));
  const parentQuery = injectQuery(() => {
    const session = sessionQuery.data();
    // a session can name itself as its parent
    const parentId =
      session?.parentId && session.parentId !== session.id
        ? session.parentId
        : '';
    return repository.session(parentId);
  });

  return { sessionQuery, parentQuery };
}
