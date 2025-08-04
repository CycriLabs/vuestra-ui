import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type DashboardDto, DashboardsApi } from '@eam-js/dashboard/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardsApiService extends DashboardsApi {
  private readonly http = inject(HttpClient);

  read(): Observable<DashboardDto> {
    return this.http.get<DashboardDto>(super.baseEndpoint);
  }
}
