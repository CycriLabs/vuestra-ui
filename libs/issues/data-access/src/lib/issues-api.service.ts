import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { CreateIssueDto, IssueDto, IssuesApi } from '@eam-js/issues/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IssuesApiService implements IssuesApi {
  constructor(private readonly http: HttpClientService) {}

  create(issue: CreateIssueDto): Observable<IssueDto> {
    return this.http.post<IssueDto>(IssuesApi.base, issue);
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(IssuesApi.base, {
      collectionParams,
    });
  }

  readOne(
    slug: string,
    collectionParams?: EntityRequestDto
  ): Observable<IssueDto> {
    return this.http.get<IssueDto>(`${IssuesApi.base}/${slug}`, {
      collectionParams,
    });
  }

  delete(slug: string): Observable<IssueDto> {
    return this.http.delete<IssueDto>(`${IssuesApi.base}/${slug}`);
  }
}
