import { inject, Injectable } from '@angular/core';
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
export class ProjectIssuesApiService {
  private readonly http = inject(HttpClientService);
  private readonly api = inject(ProjectIssuesApi);

  create(
    projectSlug: string,
    issue: ProcessRequestDto<CreateIssueDto>
  ): Observable<IssueDto> {
    const url = this.api.commands.issues(projectSlug);
    return this.http
      .post<ProcessResponseDto<IssueDto>>(url, issue)
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      this.api.queries.issues(projectSlug),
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
      this.api.queries.projectIssues(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }

  delete(projectSlug: string, businessId: string): Observable<IssueDto> {
    return this.http.delete<IssueDto>(
      this.api.commands.projectIssues(projectSlug, businessId)
    );
  }
}
