import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateTimeLogDto,
  TimeLogDto,
  TimeLogRequestParamsDto,
  TimeLogsApi,
} from '@eam-js/time-logs/api';
import { Observable } from 'rxjs';

export const TIME_LOGS_KEYS = {
  all: () => ['timeLogs'] as const,
  criteria: (criteria: TimeLogRequestParamsDto) =>
    [...TIME_LOGS_KEYS.all(), 'criteria', criteria] as const,
  timeLog: (id: string) => [...TIME_LOGS_KEYS.all(), 'timeLog', id] as const,
};

@Injectable({ providedIn: 'root' })
export class TimeLogsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreateTimeLogDto>
  ): Observable<ProcessResponseDto<TimeLogDto>> {
    return this.rb.post<
      ProcessResponseDto<TimeLogDto>,
      ProcessRequestDto<CreateTimeLogDto>
    >(TimeLogsApi.COMMAND_TIME_LOGS, {
      value: payload,
    });
  }

  read(
    requestParams: TimeLogRequestParamsDto = {}
  ): Observable<CollectionDto<TimeLogDto>> {
    return this.rb.get<CollectionDto<TimeLogDto>>(TimeLogsApi.QUERY_TIME_LOGS, {
      query: requestParams,
    });
  }
}
