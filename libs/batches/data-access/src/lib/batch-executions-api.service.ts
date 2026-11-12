import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import {
  BatchesApi,
  BatchExecution,
  BatchExecutionDetails,
  BatchExecutionQueryParams,
} from '@vuestra/batches/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

type EmptyCommand = ProcessRequestDto<Record<string, never>>;

@Service()
export class BatchExecutionsApiService {
  private readonly rb = inject(RequestBuilder);

  /** The execution history, newest first unless sorted otherwise. */
  read(
    params?: BatchExecutionQueryParams
  ): Observable<CollectionDto<BatchExecution>> {
    return this.rb.get<CollectionDto<BatchExecution>>(
      BatchesApi.QUERY_EXECUTIONS,
      { query: params }
    );
  }

  readOne(executionId: number): Observable<BatchExecutionDetails> {
    return this.rb.get<BatchExecutionDetails>(BatchesApi.QUERY_EXECUTION, {
      path: { executionId },
    });
  }

  /** Requests a running execution to stop; it is `STOPPING` until it did. */
  stop(executionId: number): Observable<void> {
    return this.rb
      .post<
        ProcessResponseDto<null>,
        EmptyCommand
      >(BatchesApi.COMMAND_STOP_EXECUTION, { value: createPayload({}) }, { path: { executionId } })
      .pipe(map(() => undefined));
  }

  /** Restarts a failed or stopped execution and returns the new execution. */
  restart(executionId: number): Observable<BatchExecution> {
    return this.rb
      .post<
        ProcessResponseDto<BatchExecution>,
        EmptyCommand
      >(BatchesApi.COMMAND_RESTART_EXECUTION, { value: createPayload({}) }, { path: { executionId } })
      .pipe(map(response => response.data));
  }
}
