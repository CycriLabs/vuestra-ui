import { inject, Service } from '@angular/core';
import { CollectionDto } from '@vuestra/backend/api';
import {
  BatchesApi,
  BatchExecution,
  BatchExecutionDetails,
  BatchExecutionQueryParams,
} from '@vuestra/batches/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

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
        unknown,
        undefined
      >(BatchesApi.COMMAND_STOP_EXECUTION, { value: undefined }, { path: { executionId } })
      .pipe(map(() => undefined));
  }

  /** Restarts a failed or stopped execution and returns the new execution. */
  restart(executionId: number): Observable<BatchExecution> {
    return this.rb.post<BatchExecution, undefined>(
      BatchesApi.COMMAND_RESTART_EXECUTION,
      { value: undefined },
      { path: { executionId } }
    );
  }
}
