import { inject, Service } from '@angular/core';
import {
  AccessDto,
  TransferOwnershipDto,
  UpdateAccessDto,
} from '@vuestra/access/api';
import {
  AgentSessionDto,
  AgentSessionFileDto,
  AgentSessionsApi,
  AgentSessionsRequestParamDto,
} from '@vuestra/agent-sessions/api';
import { CollectionDto, ProcessResponseDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

export const AGENT_SESSIONS_KEYS = {
  all: () => ['agent-sessions'] as const,
  lists: () => [...AGENT_SESSIONS_KEYS.all(), 'list'] as const,
  list: (params: AgentSessionsRequestParamDto) =>
    [...AGENT_SESSIONS_KEYS.lists(), params] as const,
  session: (id: string) =>
    [...AGENT_SESSIONS_KEYS.all(), 'session', id] as const,
  files: (id: string) => [...AGENT_SESSIONS_KEYS.session(id), 'files'] as const,
  file: (id: string, fileId: string) =>
    [...AGENT_SESSIONS_KEYS.files(id), fileId] as const,
  access: (id: string) =>
    [...AGENT_SESSIONS_KEYS.session(id), 'access'] as const,
};

@Service()
export class AgentSessionsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    query: AgentSessionsRequestParamDto = {}
  ): Observable<CollectionDto<AgentSessionDto>> {
    return this.rb.get<CollectionDto<AgentSessionDto>>(
      AgentSessionsApi.QUERY_SESSIONS,
      { query }
    );
  }

  readOne(id: string): Observable<AgentSessionDto> {
    return this.rb.get<AgentSessionDto>(AgentSessionsApi.QUERY_SESSION, {
      path: { id },
    });
  }

  /** The files of a session without their content, sorted by name. */
  readFiles(id: string): Observable<CollectionDto<AgentSessionFileDto>> {
    return this.rb.get<CollectionDto<AgentSessionFileDto>>(
      AgentSessionsApi.QUERY_FILES,
      { path: { id } }
    );
  }

  /** The bytes as they were uploaded; a compressed file stays compressed. */
  downloadFile(id: string, fileId: string): Observable<Blob> {
    return this.rb.get<Blob>(AgentSessionsApi.QUERY_FILE, {
      responseType: 'blob',
      path: { id, fileId },
    });
  }

  /** Deletes a session with its files for good; needs `MANAGE`. */
  delete(id: string): Observable<void> {
    return this.rb
      .delete<ProcessResponseDto<void>>(AgentSessionsApi.COMMAND_SESSION, {
        path: { id },
      })
      .pipe(map(() => undefined));
  }

  /**
   * Links a session to a Vuestra issue and keeps its other links; needs
   * `WRITE` on the session and `READ` on the issue. Can be repeated.
   */
  linkIssue(id: string, issueId: string): Observable<void> {
    return this.rb
      .request<unknown>('PUT', AgentSessionsApi.COMMAND_ISSUE, undefined, {
        path: { id, issueId },
      })
      .pipe(map(() => undefined));
  }

  /** Removes the link to a Vuestra issue, see {@link linkIssue}. */
  unlinkIssue(id: string, issueId: string): Observable<void> {
    return this.rb
      .delete<unknown>(AgentSessionsApi.COMMAND_ISSUE, {
        path: { id, issueId },
      })
      .pipe(map(() => undefined));
  }

  /** Owner, visibility and entries; needs `MANAGE`. */
  readAccess(id: string): Observable<AccessDto> {
    return this.rb.get<AccessDto>(AgentSessionsApi.QUERY_ACCESS, {
      path: { id },
    });
  }

  /** Replaces visibility and entries; needs `MANAGE`. */
  updateAccess(id: string, access: UpdateAccessDto): Observable<AccessDto> {
    return this.rb.put<AccessDto, UpdateAccessDto>(
      AgentSessionsApi.COMMAND_ACCESS,
      { value: access },
      { path: { id } }
    );
  }

  /**
   * Makes a person or organization the owner; needs `MANAGE`. Fails with 409
   * if the new owner already has a session with the same external ID.
   */
  transferOwnership(
    id: string,
    owner: TransferOwnershipDto
  ): Observable<AccessDto> {
    return this.rb.put<AccessDto, TransferOwnershipDto>(
      AgentSessionsApi.COMMAND_ACCESS_OWNER,
      { value: owner },
      { path: { id } }
    );
  }
}
