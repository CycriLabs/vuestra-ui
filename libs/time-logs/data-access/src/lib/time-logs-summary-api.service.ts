import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CollectionDto, createOptions, toHttpParams } from '@eam-js/core/http';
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(TimeLogsSummaryApi);

  getSummaryByEntity(
    requestParams: TimeLogEntitySummaryRequestParamsDto
  ): Observable<CollectionDto<TimeLogSummaryDto>> {
    return this.http.get<CollectionDto<TimeLogSummaryDto>>(
      this.api.queries.byEntity(),
      createOptions({
        params: toHttpParams(requestParams),
      })
    );
  }
}
