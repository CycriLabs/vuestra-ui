import { inject, Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/core/http';
import { type DashboardDto, DashboardsApi } from '@eam-js/dashboards/api';
import { Observable } from 'rxjs';

@Injectable()
export class DashboardsApiService extends DashboardsApi {
  readonly http = inject(HttpClientService);

  read(): Observable<DashboardDto> {
    return this.http.get<DashboardDto>(super.baseEndpoint);
  }
}
