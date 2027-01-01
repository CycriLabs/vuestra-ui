import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { CollectionRequestDto, createPayload } from '@vuestra/backend/api';
import {
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
  REDIRECT_ON_404,
} from '@vuestra/core/http';
import { CreateDashboardDto, UpdateWidgetDto } from '@vuestra/dashboard/api';
import { lastValueFrom } from 'rxjs';
import {
  DASHBOARDS_KEYS,
  DashboardsApiService,
} from './dashboards-api.service';

@Service()
export class DashboardsRepository {
  private readonly queryClient = inject(QueryClient);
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
    return this.queryClient.invalidateQueries({
      queryKey: DASHBOARDS_KEYS.dashboard(id),
    });
  }

  createDashboard() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreateDashboardDto }) =>
        lastValueFrom(this.client.create(createPayload(payload))),
      meta: {
        notify: {
          success: {
            title: 'dashboards.notifications.dashboardCreated.title',
            message: 'dashboards.notifications.dashboardCreated.message',
          },
          error: {
            title: 'dashboards.notifications.dashboardCreated.errorTitle',
          },
        },
      },
      onSuccess: () => {
        this.queryClient.invalidateQueries({
          queryKey: DASHBOARDS_KEYS.criteria({}),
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
      meta: {
        notify: {
          success: {
            title: 'dashboards.notifications.dashboardUpdated.title',
            message: 'dashboards.notifications.dashboardUpdated.message',
          },
          error: {
            title: 'dashboards.notifications.dashboardUpdated.errorTitle',
          },
        },
      },
      // pending until the saved dashboard is loaded, with the IDs of new widgets
      onSuccess: (_, payload) => this.discardChanges(payload.dashboardId),
    });
  }
}
