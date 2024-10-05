import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateIssueDto,
  IssueDto,
  ProjectIssuesApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectIssuesApiService implements ProjectIssuesApi {
  constructor(private readonly http: HttpClientService) {}

  create(
    projectSlug: string,
    issue: ProcessRequestDto<CreateIssueDto>
  ): Observable<IssueDto> {
    return this.http
      .post<
        ProcessResponseDto<IssueDto>
      >(ProjectIssuesApi.command.issues(projectSlug), issue)
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      ProjectIssuesApi.query.issues(projectSlug),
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
      ProjectIssuesApi.query.projectIssues(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }

  delete(projectSlug: string, businessId: string): Observable<IssueDto> {
    return this.http.delete<IssueDto>(
      ProjectIssuesApi.command.projectIssues(projectSlug, businessId)
    );
  }
}
