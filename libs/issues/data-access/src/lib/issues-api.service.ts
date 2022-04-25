import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { CreateIssueDto, IssueDto } from '@eam-js/issues/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService {
  constructor(private readonly http: HttpClientService) {}

  create(issue: CreateIssueDto): Observable<IssueDto> {
    return this.http.post<IssueDto>('issues', issue);
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>('issues', {
      collectionParams,
    });
  }

  delete(id: number): Observable<IssueDto> {
    return this.http.delete<IssueDto>(`issues/${id}`);
  }
}
