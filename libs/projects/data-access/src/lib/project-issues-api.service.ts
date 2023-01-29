import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/common/http';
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
}
