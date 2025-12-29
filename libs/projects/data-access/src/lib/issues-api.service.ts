import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto } from '@eam-js/core/processes';
import { BulkDeleteIssuesDto, IssueDto, IssuesApi } from '@eam-js/projects/api';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(IssuesApi);

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      this.api.queries.base(),
      createOptions({
        collectionParams,
      })
    );
  }

  bulkDelete(
    payload: ProcessRequestDto<BulkDeleteIssuesDto>
  ): Observable<void> {
    if (payload.data.issueIds.length === 0) {
      return of();
    }

    return this.http.post<void>(this.api.commands.bulkDelete(), payload);
  }
}
