import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
  toHttpParams,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateDashboardDto,
  type DashboardDto,
  DashboardsApi,
  UpdateWidgetDto,
} from '@eam-js/dashboard/api';
import { Observable } from 'rxjs';

export const DASHBOARDS_KEYS = {
  all: () => ['dashboards'] as const,
  criteria: (criteria?: CollectionRequestDto) =>
    [...DASHBOARDS_KEYS.all(), 'criteria', criteria] as const,
  dashboard: (id: string) =>
    [...DASHBOARDS_KEYS.all(), 'dashboard', id] as const,
  dashboardTeam: (id: string) =>
    [...DASHBOARDS_KEYS.dashboard(id), 'team'] as const,
};

@Injectable({ providedIn: 'root' })
export class DashboardsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(DashboardsApi);

  create(
    payload: ProcessRequestDto<CreateDashboardDto>
  ): Observable<ProcessResponseDto<void>> {
    return this.http.post<ProcessResponseDto<void>>(
      this.api.commands.dashboards(),
      payload
    );
  }

  read(
    params: CollectionRequestDto = {}
  ): Observable<CollectionDto<DashboardDto>> {
    return this.http.get<CollectionDto<DashboardDto>>(
      this.api.queries.dashboards(),
      {
        params: toHttpParams(params),
      }
    );
  }

  readOne(
    slug: string,
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<DashboardDto> {
    return this.http.get<DashboardDto>(
      this.api.queries.dashboard(slug),
      createOptions({
        ...options,
      })
    );
  }

  updateWidgets(
    dashboardId: string,
    payload: ProcessRequestDto<UpdateWidgetDto[]>
  ): Observable<ProcessResponseDto<void>> {
    return this.http.put<ProcessResponseDto<void>>(
      this.api.commands.dashboardWidgets(dashboardId),
      payload
    );
  }
}
