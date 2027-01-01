import { inject, Service } from '@angular/core';
import {
  AgentSessionDto,
  AgentSessionsRequestParamDto,
} from '@vuestra/agent-sessions/api';
import {
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
} from '@vuestra/core/http';
import { lastValueFrom } from 'rxjs';
import {
  AGENT_SESSIONS_KEYS,
  AgentSessionsApiService,
} from './agent-sessions-api.service';

/** Most child sessions that are loaded at once. */
const MAX_CHILDREN = 100;

/** Most sessions shown on the page of an issue. */
const MAX_ISSUE_SESSIONS = 10;

/** Most sessions offered for a search. */
const MAX_LINKABLE = 10;

/** A session and the issue to link it to, or to remove the link to. */
export interface SessionIssueLink {
  session: AgentSessionDto;
  /** ID of the Vuestra issue, not its key. */
  issueId: string;
}

/** Server state of the agent sessions. */
@Service()
export class AgentSessionsRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(AgentSessionsApiService);

  sessions(params: AgentSessionsRequestParamDto) {
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.list(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      placeholderData: keepPreviousData,
    });
  }

  session(id: string) {
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.session(id),
      queryFn: () => lastValueFrom(this.service.readOne(id)),
      enabled: !!id,
    });
  }

  /** The sessions the session has started, in the order of their start. */
  children(parentId: string) {
    const params: AgentSessionsRequestParamDto = {
      parentId,
      $top: MAX_CHILDREN,
      $sort: ['startTime,asc'],
    };
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.list(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      enabled: !!parentId,
    });
  }

  /**
   * The sessions linked to an issue, the last started first. Without the
   * previous data, as it belongs to another issue.
   */
  issueSessions(issueId: string) {
    const params: AgentSessionsRequestParamDto = {
      link: issueId,
      $top: MAX_ISSUE_SESSIONS,
      $sort: ['startTime,desc'],
    };
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.list(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      enabled: !!issueId,
    });
  }

  /**
   * The sessions found by title or handoff summary that the user may link to
   * an issue.
   *
   * @param linked Number of sessions that are linked to the issue already.
   *   The API cannot leave them out, so that many more are loaded.
   */
  linkableSessions(search: string, linked: number) {
    const params: AgentSessionsRequestParamDto = {
      ...(search && { search }),
      permission: 'WRITE',
      $top: MAX_LINKABLE + linked,
      $sort: ['startTime,desc'],
    };
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.list(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
    });
  }

  files(id: string) {
    return queryOptions({
      queryKey: AGENT_SESSIONS_KEYS.files(id),
      queryFn: () => lastValueFrom(this.service.readFiles(id)),
      enabled: !!id,
    });
  }

  /**
   * Deletes a session. The caller leaves its page and then calls
   * {@link forget}, as reloading the deleted session would answer 404.
   */
  deleteSession() {
    return mutationOptions({
      mutationFn: ({ id }: AgentSessionDto) =>
        lastValueFrom(this.service.delete(id)),
      meta: {
        notify: {
          success: {
            title: 'agentSessions.delete.successTitle',
            message: 'agentSessions.delete.success',
            params: (_: unknown, { title }: AgentSessionDto) => ({ title }),
          },
          error: { title: 'agentSessions.delete.errorTitle' },
        },
      },
      onSuccess: () => {
        this.queryClient.invalidateQueries({
          queryKey: AGENT_SESSIONS_KEYS.lists(),
        });
      },
    });
  }

  linkIssue() {
    return mutationOptions({
      mutationFn: ({ session, issueId }: SessionIssueLink) =>
        lastValueFrom(this.service.linkIssue(session.id, issueId)),
      meta: {
        notify: {
          success: {
            title: 'agentSessionsShared.issueSessions.notify.linkedTitle',
            message: 'agentSessionsShared.issueSessions.notify.linked',
            params: (_: unknown, { session }: SessionIssueLink) => ({
              title: session.title,
            }),
          },
          error: {
            title: 'agentSessionsShared.issueSessions.notify.linkErrorTitle',
          },
        },
      },
      onSettled: (_, __, { session }) => this.linksChanged(session.id),
    });
  }

  /** Removes the link only, not the session. */
  unlinkIssue() {
    return mutationOptions({
      mutationFn: ({ session, issueId }: SessionIssueLink) =>
        lastValueFrom(this.service.unlinkIssue(session.id, issueId)),
      meta: {
        notify: {
          success: {
            title: 'agentSessionsShared.issueSessions.notify.unlinkedTitle',
            message: 'agentSessionsShared.issueSessions.notify.unlinked',
            params: (_: unknown, { session }: SessionIssueLink) => ({
              title: session.title,
            }),
          },
          error: {
            title: 'agentSessionsShared.issueSessions.notify.unlinkErrorTitle',
          },
        },
      },
      onSettled: (_, __, { session }) => this.linksChanged(session.id),
    });
  }

  /** Drops the cached data of a deleted session. */
  forget(id: string) {
    this.queryClient.removeQueries({
      queryKey: AGENT_SESSIONS_KEYS.session(id),
    });
  }

  /** Reloads everything, e.g. after the access to a session changed. */
  invalidate() {
    return this.queryClient.invalidateQueries({
      queryKey: AGENT_SESSIONS_KEYS.all(),
    });
  }

  /**
   * Reloads the lists and the details, also after an error: the session or
   * the access to it may have changed in the meantime.
   */
  private linksChanged(id: string) {
    return Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: AGENT_SESSIONS_KEYS.lists(),
      }),
      this.queryClient.invalidateQueries({
        queryKey: AGENT_SESSIONS_KEYS.session(id),
        exact: true,
      }),
    ]);
  }
}
