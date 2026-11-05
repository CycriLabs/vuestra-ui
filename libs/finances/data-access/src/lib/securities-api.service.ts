import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  createPayload,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { ApiError, RequestBuilder } from '@vuestra/core/http';
import {
  CreateSecurityDto,
  PeriodParams,
  SecuritiesApi,
  SecurityDto,
  SecurityFundamentalsDto,
  SecurityPriceDto,
  SecurityPriceSyncDto,
  SecurityQueryParams,
  SetSecurityPriceDto,
  SyncSecurityPricesDto,
  UpdateSecurityDto,
} from '@vuestra/finances/api';
import { catchError, map, Observable, of, throwError } from 'rxjs';

export const SECURITIES_KEYS = {
  all: () => ['securities'] as const,
  search: (search: string) => [...SECURITIES_KEYS.all(), search] as const,
  prices: (id: string, period: PeriodParams) =>
    [...SECURITIES_KEYS.all(), id, 'prices', period] as const,
  fundamentals: (id: string) =>
    [...SECURITIES_KEYS.all(), id, 'fundamentals'] as const,
  priceSync: () => ['securityPriceSync'] as const,
};

@Service()
export class SecuritiesApiService {
  private readonly rb = inject(RequestBuilder);

  read(params?: SecurityQueryParams): Observable<CollectionDto<SecurityDto>> {
    return this.rb.get<CollectionDto<SecurityDto>>(
      SecuritiesApi.QUERY_SECURITIES,
      { query: params }
    );
  }

  readOne(id: string): Observable<SecurityDto> {
    return this.rb.get<SecurityDto>(SecuritiesApi.QUERY_SECURITY, {
      path: { id },
    });
  }

  readPrices(
    id: string,
    period?: PeriodParams
  ): Observable<CollectionDto<SecurityPriceDto>> {
    return this.rb.get<CollectionDto<SecurityPriceDto>>(
      SecuritiesApi.QUERY_SECURITY_PRICES,
      { path: { id }, query: period }
    );
  }

  /** Key figures from the market data provider. */
  readFundamentals(id: string): Observable<SecurityFundamentalsDto> {
    return this.rb.get<SecurityFundamentalsDto>(
      SecuritiesApi.QUERY_SECURITY_FUNDAMENTALS,
      { path: { id } }
    );
  }

  create(
    payload: ProcessRequestDto<CreateSecurityDto>
  ): Observable<SecurityDto> {
    return this.rb
      .post<
        ProcessResponseDto<SecurityDto>,
        ProcessRequestDto<CreateSecurityDto>
      >(SecuritiesApi.COMMAND_SECURITIES, { value: payload })
      .pipe(map(response => response.data));
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateSecurityDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateSecurityDto>>(
      SecuritiesApi.COMMAND_SECURITY,
      { value: payload },
      { path: { id } }
    );
  }

  setPrice(
    id: string,
    payload: ProcessRequestDto<SetSecurityPriceDto>
  ): Observable<SecurityPriceDto> {
    return this.rb
      .post<
        ProcessResponseDto<SecurityPriceDto>,
        ProcessRequestDto<SetSecurityPriceDto>
      >(SecuritiesApi.COMMAND_SECURITY_PRICES, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  /**
   * Reads the running or else the last finished price synchronization; `null`
   * if none was started yet.
   */
  priceSyncStatus(): Observable<SecurityPriceSyncDto | null> {
    return this.rb
      .get<SecurityPriceSyncDto>(SecuritiesApi.QUERY_SECURITY_PRICES_SYNC)
      .pipe(
        catchError((error: unknown) =>
          error instanceof ApiError && error.status === 404
            ? of(null)
            : throwError(() => error)
        )
      );
  }

  /**
   * Starts a price synchronization of the given securities in the background
   * and returns the started run; without ids, the watchlist is synchronized.
   * Its progress is read with {@link priceSyncStatus}.
   */
  syncPrices(securityIds?: string[]): Observable<SecurityPriceSyncDto> {
    return this.rb
      .post<
        ProcessResponseDto<SecurityPriceSyncDto>,
        ProcessRequestDto<SyncSecurityPricesDto>
      >(SecuritiesApi.COMMAND_SYNC_SECURITY_PRICES, {
        value: createPayload(securityIds ? { securityIds } : {}),
      })
      .pipe(map(response => response.data));
  }
}
