import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CollectionDto, createOptions, toHttpParams } from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(TimeLogsApi);

  create(
    payload: ProcessRequestDto<CreateTimeLogDto>
  ): Observable<ProcessResponseDto<TimeLogDto>> {
    return this.http.post<ProcessResponseDto<TimeLogDto>>(
      this.api.commands.timeLogs(),
      payload
    );
  }

  read(
    requestParams: TimeLogRequestParamsDto
  ): Observable<CollectionDto<TimeLogDto>> {
    return this.http.get<CollectionDto<TimeLogDto>>(
      this.api.queries.timeLogs(),
      createOptions({
        params: toHttpParams(requestParams),
        collectionParams: requestParams,
      })
    );
  }
}
