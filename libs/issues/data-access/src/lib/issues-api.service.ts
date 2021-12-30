import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/common/http';
import { IssueDto } from '@eam-js/issues/api';
import { Observable } from 'rxjs';

@Injectable()
export class IssuesApiService {
  constructor(private readonly http: HttpClientService) {}

  read(params: any): Observable<IssueDto[]> {
    return this.http.get<IssueDto[]>('issues', { params });
  }

  create(issue: any): Observable<IssueDto> {
    return this.http.post<IssueDto>('issues', issue);
  }
}
