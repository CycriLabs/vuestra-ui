import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { IssueDto, IssuesApi } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(IssuesApi);

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }
}
