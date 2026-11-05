import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { ApiError, RequestBuilder } from '@vuestra/core/http';
import {
  ExchangeRateDto,
  ExchangeRateQueryParams,
  ExchangeRatesApi,
  ExchangeRateSyncDto,
  SetExchangeRateDto,
  SyncExchangeRatesDto,
} from '@vuestra/finances/api';
import { catchError, map, Observable, of, throwError } from 'rxjs';

export const EXCHANGE_RATES_KEYS = {
  all: () => ['exchangeRates'] as const,
  criteria: (params: ExchangeRateQueryParams) =>
    [...EXCHANGE_RATES_KEYS.all(), params] as const,
  sync: () => ['exchangeRateSync'] as const,
};

@Service()
export class ExchangeRatesApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    params?: ExchangeRateQueryParams
  ): Observable<CollectionDto<ExchangeRateDto>> {
    return this.rb.get<CollectionDto<ExchangeRateDto>>(
      ExchangeRatesApi.QUERY_EXCHANGE_RATES,
      { query: params }
    );
  }

  readOne(id: string): Observable<ExchangeRateDto> {
    return this.rb.get<ExchangeRateDto>(ExchangeRatesApi.QUERY_EXCHANGE_RATE, {
      path: { id },
    });
  }

  /** Creates the rate or replaces an existing one for the same pair and date. */
  set(
    payload: ProcessRequestDto<SetExchangeRateDto>
  ): Observable<ExchangeRateDto> {
    return this.rb
      .post<
        ProcessResponseDto<ExchangeRateDto>,
        ProcessRequestDto<SetExchangeRateDto>
      >(ExchangeRatesApi.COMMAND_EXCHANGE_RATES, { value: payload })
      .pipe(map(response => response.data));
  }

  /**
   * Reads the running or else the last finished synchronization; `null` if
   * none was started since the backend started.
   */
  readSync(): Observable<ExchangeRateSyncDto | null> {
    return this.rb
      .get<ExchangeRateSyncDto>(ExchangeRatesApi.QUERY_EXCHANGE_RATES_SYNC)
      .pipe(
        catchError((error: unknown) =>
          error instanceof ApiError && error.status === 404
            ? of(null)
            : throwError(() => error)
        )
      );
  }

  /**
   * Starts a synchronization in the background and returns the started run;
   * its progress is read with {@link readSync}.
   */
  synchronize(
    payload: ProcessRequestDto<SyncExchangeRatesDto>
  ): Observable<ExchangeRateSyncDto> {
    return this.rb
      .post<
        ProcessResponseDto<ExchangeRateSyncDto>,
        ProcessRequestDto<SyncExchangeRatesDto>
      >(ExchangeRatesApi.COMMAND_SYNC_EXCHANGE_RATES, { value: payload })
      .pipe(map(response => response.data));
  }

  delete(id: string, payload: ProcessRequestDto<unknown>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      ExchangeRatesApi.COMMAND_DELETE_EXCHANGE_RATE,
      { value: payload },
      { path: { id } }
    );
  }
}
