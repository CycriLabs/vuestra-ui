import { inject, Injectable } from '@angular/core';
import { CollectionDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  TimeLogEntitySummaryRequestParamsDto,
  TimeLogsSummaryApi,
  TimeLogSummaryDto,
} from '@eam-js/time-logs/api';
import { Observable } from 'rxjs';

export const TIME_LOGS_SUMMARY_KEYS = {
  all: () => ['timeLogsSummary'] as const,
  criteria: (criteria: TimeLogEntitySummaryRequestParamsDto) =>
    [...TIME_LOGS_SUMMARY_KEYS.all(), 'criteria', criteria] as const,
};

@Injectable({ providedIn: 'root' })
export class TimeLogsSummaryApiService {
  private readonly rb = inject(RequestBuilder);

  getSummaryByEntity(
    requestParams: TimeLogEntitySummaryRequestParamsDto
  ): Observable<CollectionDto<TimeLogSummaryDto>> {
    return this.rb.get<CollectionDto<TimeLogSummaryDto>>(
      TimeLogsSummaryApi.QUERY_TIME_LOGS_SUMMARY,
      {
        query: requestParams,
      }
    );
  }
}
