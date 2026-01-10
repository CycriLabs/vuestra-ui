import { inject, Injectable } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import {
  HttpError,
  mutationOptions,
  QueryClient,
  queryOptions,
} from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import {
  CreateTimeLogDto,
  TimeLogEntitySummaryRequestParamsDto,
  TimeLogRequestParamsDto,
} from '@eam-js/time-logs/api';
import { lastValueFrom } from 'rxjs';
import { TIME_LOGS_KEYS, TimeLogsApiService } from './time-logs-api.service';
import {
  TIME_LOGS_SUMMARY_KEYS,
  TimeLogsSummaryApiService,
} from './time-logs-summary-api.service';

@Injectable({ providedIn: 'root' })
export class TimeLogsRepository {
  private readonly toast = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly client = inject(TimeLogsApiService);
  private readonly summaryClient = inject(TimeLogsSummaryApiService);

  readTimeLogs(queryParams: TimeLogRequestParamsDto) {
    return queryOptions({
      queryKey: TIME_LOGS_KEYS.criteria(queryParams),
      queryFn: () => lastValueFrom(this.client.read(queryParams)),
    });
  }

  createTimeLog() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreateTimeLogDto }) =>
        lastValueFrom(this.client.create(createPayload(payload))),
      onSuccess: () => {
        this.toast.success({
          title: 'timeLogs.notifications.timeLogCreated.title',
          message: 'timeLogs.notifications.timeLogCreated.message',
        });
        this.queryClient.invalidateQueries({
          queryKey: TIME_LOGS_KEYS.criteria({}),
        });
      },
      onError: (error: HttpError) => {
        this.toast.error({
          title: 'timeLogs.notifications.timeLogCreated.errorTitle',
          message: error.message,
        });
      },
    });
  }

  readTimeLogsSummaryByEntity(
    queryParams: TimeLogEntitySummaryRequestParamsDto
  ) {
    return queryOptions({
      queryKey: TIME_LOGS_SUMMARY_KEYS.criteria(queryParams),
      queryFn: () =>
        lastValueFrom(this.summaryClient.getSummaryByEntity(queryParams)),
    });
  }
}
