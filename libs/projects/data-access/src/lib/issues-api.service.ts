import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
  toHttpParams,
} from '@eam-js/core/http';
import { ProcessRequestDto } from '@eam-js/core/processes';
import {
  BulkDeleteIssuesDto,
  IssueDto,
  IssuesApi,
  IssuesRequestParamDto,
} from '@eam-js/projects/api';
import { Observable, of } from 'rxjs';

export const ISSUES_KEYS = {
  all: () => ['issues'] as const,
  criteria: (criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'criteria', criteria] as const,
  issue: (id: string) => [...ISSUES_KEYS.all(), 'issue', id] as const,
  children: (parentId: string, criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'children', parentId, criteria] as const,
};

@Injectable({ providedIn: 'root' })
export class IssuesApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(IssuesApi);

  read(
    collectionParams: IssuesRequestParamDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      this.api.queries.read(),
      createOptions({
        collectionParams,
        params: toHttpParams(collectionParams),
      })
    );
  }

  readOne(id: string): Observable<IssueDto> {
    return this.http.get<IssueDto>(this.api.queries.readOne(id));
  }

  bulkDelete(
    payload: ProcessRequestDto<BulkDeleteIssuesDto>
  ): Observable<void> {
    if (payload.data.issueIds.length === 0) {
      return of();
    }

    return this.http.post<void>(this.api.commands.bulkDelete(), payload);
  }

  readChildren(
    parentId: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      this.api.queries.readChildren(parentId),
      createOptions({
        collectionParams,
      })
    );
  }
}
