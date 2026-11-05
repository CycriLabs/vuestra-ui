import { inject, Service } from '@angular/core';
import {
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { ApiError, RequestBuilder } from '@vuestra/core/http';
import {
  DividendsApi,
  DividendSyncDto,
  SyncDividendsDto,
} from '@vuestra/finances/api';
import { catchError, map, Observable, of, throwError } from 'rxjs';

export const DIVIDENDS_KEYS = {
  all: () => ['dividends'] as const,
  sync: () => [...DIVIDENDS_KEYS.all(), 'sync'] as const,
};

@Service()
export class DividendsApiService {
  private readonly rb = inject(RequestBuilder);

  /**
   * Reads the running or else the last finished dividend synchronization;
   * `null` if none was started since the backend started.
   */
  syncStatus(): Observable<DividendSyncDto | null> {
    return this.rb
      .get<DividendSyncDto>(DividendsApi.QUERY_DIVIDENDS_SYNC)
      .pipe(
        catchError((error: unknown) =>
          error instanceof ApiError && error.status === 404
            ? of(null)
            : throwError(() => error)
        )
      );
  }

  /**
   * Starts a dividend synchronization of the held securities in the
   * background and returns the started run; its progress is read with
   * {@link syncStatus}. With `force`, securities synchronized recently are
   * synchronized again. Fails with 409 while a run is in progress and with 503
   * if no dividend data provider is available.
   */
  sync(force = false): Observable<DividendSyncDto> {
    return this.rb
      .post<
        ProcessResponseDto<DividendSyncDto>,
        ProcessRequestDto<SyncDividendsDto>
      >(DividendsApi.COMMAND_SYNC_DIVIDENDS, {
        value: createPayload<SyncDividendsDto>({ force }),
      })
      .pipe(map(response => response.data));
  }
}
