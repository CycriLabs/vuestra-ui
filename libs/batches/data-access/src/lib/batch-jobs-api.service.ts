import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import {
  BatchesApi,
  BatchExecution,
  BatchJob,
  StartBatchJobDto,
} from '@vuestra/batches/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

@Service()
export class BatchJobsApiService {
  private readonly rb = inject(RequestBuilder);

  /** All jobs of the catalog, sorted by display name. */
  read(): Observable<CollectionDto<BatchJob>> {
    return this.rb.get<CollectionDto<BatchJob>>(BatchesApi.QUERY_JOBS);
  }

  readOne(jobName: string): Observable<BatchJob> {
    return this.rb.get<BatchJob>(BatchesApi.QUERY_JOB, { path: { jobName } });
  }

  /**
   * Starts the job and returns the new execution (status `STARTING`). Fails
   * with a validation error if a parameter is invalid or the job is already
   * running and does not allow concurrent executions.
   */
  start(
    jobName: string,
    payload: ProcessRequestDto<StartBatchJobDto>
  ): Observable<BatchExecution> {
    return this.rb
      .post<
        ProcessResponseDto<BatchExecution>,
        ProcessRequestDto<StartBatchJobDto>
      >(BatchesApi.COMMAND_START_JOB, { value: payload }, { path: { jobName } })
      .pipe(map(response => response.data));
  }
}
