import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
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
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreateDashboardDto>
  ): Observable<ProcessResponseDto<void>> {
    return this.rb.post<
      ProcessResponseDto<void>,
      ProcessRequestDto<CreateDashboardDto>
    >(DashboardsApi.COMMAND_DASHBOARDS, { value: payload });
  }

  read(
    params: CollectionRequestDto = {}
  ): Observable<CollectionDto<DashboardDto>> {
    return this.rb.get<CollectionDto<DashboardDto>>(
      DashboardsApi.QUERY_DASHBOARDS,
      {
        query: params,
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
    return this.rb.get<DashboardDto>(DashboardsApi.QUERY_DASHBOARD, {
      path: { id: slug },
      query: options?.collectionParams,
      context: options?.context,
    });
  }

  updateWidgets(
    dashboardId: string,
    payload: ProcessRequestDto<UpdateWidgetDto[]>
  ): Observable<ProcessResponseDto<void>> {
    return this.rb.put<
      ProcessResponseDto<void>,
      ProcessRequestDto<UpdateWidgetDto[]>
    >(
      DashboardsApi.COMMAND_WIDGETS,
      {
        value: payload,
      },
      {
        path: { dashboardId },
      }
    );
  }
}
