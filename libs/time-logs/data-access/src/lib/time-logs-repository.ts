import { inject, Service } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { mutationOptions, QueryClient, queryOptions } from '@vuestra/core/http';
import {
  CreateTimeLogDto,
  TimeLogEntitySummaryRequestParamsDto,
  TimeLogRequestParamsDto,
} from '@vuestra/time-logs/api';
import { lastValueFrom } from 'rxjs';
import { TIME_LOGS_KEYS, TimeLogsApiService } from './time-logs-api.service';
import {
  TIME_LOGS_SUMMARY_KEYS,
  TimeLogsSummaryApiService,
} from './time-logs-summary-api.service';

@Service()
export class TimeLogsRepository {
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
      meta: {
        notify: {
          success: {
            title: 'timeLogs.notifications.timeLogCreated.title',
            message: 'timeLogs.notifications.timeLogCreated.message',
          },
          error: { title: 'timeLogs.notifications.timeLogCreated.errorTitle' },
        },
      },
      onSuccess: () => {
        this.queryClient.invalidateQueries({
          queryKey: TIME_LOGS_KEYS.criteria({}),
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
