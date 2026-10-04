import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  ExchangeRateDto,
  ExchangeRateQueryParams,
  ExchangeRatesApi,
  SetExchangeRateDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const EXCHANGE_RATES_KEYS = {
  all: () => ['exchangeRates'] as const,
  criteria: (params: ExchangeRateQueryParams) =>
    [...EXCHANGE_RATES_KEYS.all(), params] as const,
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

  delete(id: string, payload: ProcessRequestDto<unknown>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      ExchangeRatesApi.COMMAND_DELETE_EXCHANGE_RATE,
      { value: payload },
      { path: { id } }
    );
  }
}
