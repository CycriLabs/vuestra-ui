import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import {
  CollectionRequestDto,
  HttpError,
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
  REDIRECT_ON_404,
} from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { CreateDashboardDto, UpdateWidgetDto } from '@eam-js/dashboard/api';
import { lastValueFrom } from 'rxjs';
import {
  DASHBOARDS_KEYS,
  DashboardsApiService,
} from './dashboards-api.service';

@Injectable({ providedIn: 'root' })
export class DashboardsRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly client = inject(DashboardsApiService);

  dashboards(params?: CollectionRequestDto) {
    return queryOptions({
      queryKey: DASHBOARDS_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.client.read(params)),
      placeholderData: keepPreviousData,
    });
  }

  dashboard(id: string) {
    return queryOptions({
      queryKey: DASHBOARDS_KEYS.dashboard(id),
      queryFn: () =>
        lastValueFrom(
          this.client.readOne(id, {
            context: new HttpContext().set(REDIRECT_ON_404, true),
          })
        ),
    });
  }

  discardChanges(id: string) {
    this.queryClient.invalidateQueries({
      queryKey: DASHBOARDS_KEYS.dashboard(id),
    });
  }

  createDashboard() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreateDashboardDto }) =>
        lastValueFrom(this.client.create(createPayload(payload))),
      onSuccess: () => {
        this.toastService.success({
          title: 'dashboards.notifications.dashboardCreated.title',
          message: 'dashboards.notifications.dashboardCreated.message',
        });
        this.queryClient.invalidateQueries({
          queryKey: DASHBOARDS_KEYS.criteria({}),
        });
      },
      onError: (error: HttpError) => {
        this.toastService.error({
          title: 'dashboards.notifications.dashboardCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }

  updateWidgets() {
    return mutationOptions({
      mutationFn: ({
        dashboardId,
        payload,
      }: {
        dashboardId: string;
        payload: UpdateWidgetDto[];
      }) =>
        lastValueFrom(
          this.client.updateWidgets(dashboardId, createPayload(payload))
        ),
      onSuccess: (_, payload) => {
        this.toastService.success({
          title: 'dashboards.notifications.dashboardUpdated.title',
          message: 'dashboards.notifications.dashboardUpdated.message',
        });
        this.discardChanges(payload.dashboardId);
      },
      onError: (error: HttpError) => {
        this.toastService.error({
          title: 'dashboards.notifications.dashboardUpdated.errorTitle',
          message: error.message,
        });
      },
    });
  }
}
