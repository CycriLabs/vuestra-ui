import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/common/http';
import { DashboardDto, DashboardsApi } from '@eam-js/dashboards/api';
import { Observable } from 'rxjs';

@Injectable()
export class DashboardsApiService extends DashboardsApi {
  constructor(private readonly http: HttpClientService) {
    super();
  }

  read(): Observable<DashboardDto> {
    return this.http.get<DashboardDto>(super.baseEndpoint);
  }
}
