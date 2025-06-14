import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { IssueDto, IssuesApi } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService implements IssuesApi {
  readonly http = inject(HttpClientService);

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(IssuesApi.query.base(), {
      collectionParams,
    });
  }
}
