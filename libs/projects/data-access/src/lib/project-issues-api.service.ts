import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { CreateIssueDto, IssueDto } from '@eam-js/issues/api';
import { ProjectIssuesApi } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectIssuesApiService implements ProjectIssuesApi {
  constructor(private readonly http: HttpClientService) {}

  create(projectSlug: string, issue: CreateIssueDto): Observable<IssueDto> {
    return this.http.post<IssueDto>(
      ProjectIssuesApi.issues(projectSlug),
      issue
    );
  }

  read(
    projectSlug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      ProjectIssuesApi.issues(projectSlug),
      {
        collectionParams,
      }
    );
  }

  readOne(
    projectSlug: string,
    businessId: string,
    collectionParams?: EntityRequestDto
  ): Observable<IssueDto> {
    return this.http.get<IssueDto>(
      ProjectIssuesApi.projectIssues(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }

  delete(projectSlug: string, businessId: string): Observable<IssueDto> {
    return this.http.delete<IssueDto>(
      ProjectIssuesApi.projectIssues(projectSlug, businessId)
    );
  }
}
