import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { IssueDto } from '@eam-js/issues/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService {
  constructor(private readonly http: HttpClientService) {}

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>('issues', {
      collectionParams,
    });
  }

  create(issue: any): Observable<IssueDto> {
    return this.http.post<IssueDto>('issues', issue);
  }
}
