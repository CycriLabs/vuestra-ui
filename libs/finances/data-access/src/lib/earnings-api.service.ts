import { inject, Service } from '@angular/core';
import {
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { ApiError, RequestBuilder } from '@vuestra/core/http';
import {
  EarningsApi,
  EarningsCalendarDto,
  EarningsCalendarParams,
  EarningsScope,
  EarningsSyncDto,
  SyncEarningsDto,
} from '@vuestra/finances/api';
import { catchError, map, Observable, of, throwError } from 'rxjs';

export const EARNINGS_KEYS = {
  all: () => ['earnings'] as const,
  calendars: () => [...EARNINGS_KEYS.all(), 'calendar'] as const,
  calendar: (params: EarningsCalendarParams) =>
    [...EARNINGS_KEYS.calendars(), params] as const,
  sync: () => [...EARNINGS_KEYS.all(), 'sync'] as const,
};

@Service()
export class EarningsApiService {
  private readonly rb = inject(RequestBuilder);

  /**
   * Reads the earnings events of the tracked securities of the `scope`
   * announced from `from` to `to` (ISO 8601 dates, both included). The
   * backend defaults to three months before and after today and all tracked
   * securities.
   */
  calendar(
    from?: string | null,
    to?: string | null,
    scope?: EarningsScope | null
  ): Observable<EarningsCalendarDto> {
    return this.rb.get<EarningsCalendarDto>(EarningsApi.QUERY_EARNINGS, {
      query: { from, to, scope },
    });
  }

  /**
   * Reads the running or else the last finished earnings synchronization;
   * `null` if none was started since the backend started.
   */
  syncStatus(): Observable<EarningsSyncDto | null> {
    return this.rb
      .get<EarningsSyncDto>(EarningsApi.QUERY_EARNINGS_SYNC)
      .pipe(
        catchError((error: unknown) =>
          error instanceof ApiError && error.status === 404
            ? of(null)
            : throwError(() => error)
        )
      );
  }

  /**
   * Starts an earnings synchronization of the tracked securities in the
   * background and returns the started run; its progress is read with
   * {@link syncStatus}. With `force`, securities synchronized recently are
   * synchronized again. Fails with 409 while a run is in progress and with 503
   * if no earnings data provider is available.
   */
  sync(force = false): Observable<EarningsSyncDto> {
    return this.rb
      .post<
        ProcessResponseDto<EarningsSyncDto>,
        ProcessRequestDto<SyncEarningsDto>
      >(EarningsApi.COMMAND_SYNC_EARNINGS, {
        value: createPayload<SyncEarningsDto>({ force }),
      })
      .pipe(map(response => response.data));
  }
}
