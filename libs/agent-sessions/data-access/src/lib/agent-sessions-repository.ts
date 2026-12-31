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
}
