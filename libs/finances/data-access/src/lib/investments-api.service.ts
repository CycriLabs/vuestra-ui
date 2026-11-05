import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateTradeDto,
  InvestmentsApi,
  PortfolioDto,
  TradeDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const INVESTMENTS_KEYS = {
  all: () => ['investments'] as const,
  trades: (accountId: string) =>
    [...INVESTMENTS_KEYS.all(), accountId, 'trades'] as const,
  portfolio: (accountId: string) =>
    [...INVESTMENTS_KEYS.all(), accountId, 'portfolio'] as const,
};

@Service()
export class InvestmentsApiService {
  private readonly rb = inject(RequestBuilder);

  readTrades(accountId: string): Observable<CollectionDto<TradeDto>> {
    return this.rb.get<CollectionDto<TradeDto>>(
      InvestmentsApi.QUERY_ACCOUNT_TRADES,
      { path: { accountId } }
    );
  }

  readPortfolio(accountId: string): Observable<PortfolioDto> {
    return this.rb.get<PortfolioDto>(InvestmentsApi.QUERY_ACCOUNT_PORTFOLIO, {
      path: { accountId },
    });
  }

  createTrade(
    accountId: string,
    payload: ProcessRequestDto<CreateTradeDto>
  ): Observable<TradeDto> {
    return this.rb
      .post<
        ProcessResponseDto<TradeDto>,
        ProcessRequestDto<CreateTradeDto>
      >(InvestmentsApi.COMMAND_ACCOUNT_TRADES, { value: payload }, { path: { accountId } })
      .pipe(map(response => response.data));
  }

  deleteTrade(
    accountId: string,
    id: string,
    payload: ProcessRequestDto<unknown>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      InvestmentsApi.COMMAND_DELETE_ACCOUNT_TRADE,
      { value: payload },
      { path: { accountId, id } }
    );
  }
}
