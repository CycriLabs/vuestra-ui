import { inject, Service } from '@angular/core';
import { CollectionDto } from '@vuestra/backend/api';
import {
  BatchesApi,
  BatchExecution,
  BatchNextExecutionsQueryParams,
  BatchSchedule,
  BatchScheduleNextExecutions,
  BatchScheduleQueryParams,
  CreateBatchScheduleDto,
  UpdateBatchScheduleDto,
} from '@vuestra/batches/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

@Service()
export class BatchSchedulesApiService {
  private readonly rb = inject(RequestBuilder);

  /** The schedules sorted by name; not paged. */
  read(
    params?: BatchScheduleQueryParams
  ): Observable<CollectionDto<BatchSchedule>> {
    return this.rb.get<CollectionDto<BatchSchedule>>(
      BatchesApi.QUERY_SCHEDULES,
      { query: params }
    );
  }

  readOne(id: string): Observable<BatchSchedule> {
    return this.rb.get<BatchSchedule>(BatchesApi.QUERY_SCHEDULE, {
      path: { id },
    });
  }

  /**
   * The next times a cron expression fires in a time zone. Fails with a
   * message if the expression or the zone is invalid.
   */
  readNextExecutions(
    params: BatchNextExecutionsQueryParams
  ): Observable<BatchScheduleNextExecutions> {
    return this.rb.get<BatchScheduleNextExecutions>(
      BatchesApi.QUERY_NEXT_EXECUTIONS,
      { query: params }
    );
  }

  create(payload: CreateBatchScheduleDto): Observable<BatchSchedule> {
    return this.rb.post<BatchSchedule, CreateBatchScheduleDto>(
      BatchesApi.COMMAND_SCHEDULES,
      { value: payload }
    );
  }

  update(
    id: string,
    payload: UpdateBatchScheduleDto
  ): Observable<BatchSchedule> {
    return this.rb.put<BatchSchedule, UpdateBatchScheduleDto>(
      BatchesApi.COMMAND_SCHEDULE,
      { value: payload },
      { path: { id } }
    );
  }

  delete(id: string): Observable<void> {
    return this.rb
      .delete<unknown>(BatchesApi.COMMAND_SCHEDULE, { path: { id } })
      .pipe(map(() => undefined));
  }

  enable(id: string): Observable<BatchSchedule> {
    return this.command<BatchSchedule>(BatchesApi.COMMAND_ENABLE_SCHEDULE, id);
  }

  disable(id: string): Observable<BatchSchedule> {
    return this.command<BatchSchedule>(BatchesApi.COMMAND_DISABLE_SCHEDULE, id);
  }

  /**
   * Executes the schedule's job with its parameters right away and returns
   * the new execution.
   */
  execute(id: string): Observable<BatchExecution> {
    return this.command<BatchExecution>(
      BatchesApi.COMMAND_EXECUTE_SCHEDULE,
      id
    );
  }

  private command<T>(path: string, id: string): Observable<T> {
    return this.rb.post<T, undefined>(
      path,
      { value: undefined },
      { path: { id } }
    );
  }
}
