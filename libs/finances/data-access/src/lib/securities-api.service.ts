import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateSecurityDto,
  PeriodParams,
  SecuritiesApi,
  SecurityDto,
  SecurityFundamentalsDto,
  SecurityPriceDto,
  SecurityQueryParams,
  SetSecurityPriceDto,
  UpdateSecurityDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const SECURITIES_KEYS = {
  all: () => ['securities'] as const,
  search: (search: string) => [...SECURITIES_KEYS.all(), search] as const,
  prices: (id: string, period: PeriodParams) =>
    [...SECURITIES_KEYS.all(), id, 'prices', period] as const,
  fundamentals: (id: string) =>
    [...SECURITIES_KEYS.all(), id, 'fundamentals'] as const,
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
}
