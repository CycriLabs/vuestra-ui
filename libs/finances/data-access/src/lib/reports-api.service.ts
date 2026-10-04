import { inject, Service } from '@angular/core';
import { RequestBuilder } from '@eam-js/core/http';
import {
  IncomeStatementDto,
  NetWorthDto,
  ReportParams,
  ReportsApi,
} from '@eam-js/finances/api';
import { Observable } from 'rxjs';

export const REPORTS_KEYS = {
  all: () => ['reports'] as const,
  incomeStatement: (params: ReportParams) =>
    [...REPORTS_KEYS.all(), 'incomeStatement', params] as const,
  netWorth: (params: ReportParams) =>
    [...REPORTS_KEYS.all(), 'netWorth', params] as const,
};

@Service()
export class ReportsApiService {
  private readonly rb = inject(RequestBuilder);

  readIncomeStatement(params: ReportParams): Observable<IncomeStatementDto> {
    return this.rb.get<IncomeStatementDto>(ReportsApi.QUERY_INCOME_STATEMENT, {
      query: params,
    });
  }

  readNetWorth(params: ReportParams): Observable<NetWorthDto> {
    return this.rb.get<NetWorthDto>(ReportsApi.QUERY_NET_WORTH, {
      query: params,
    });
  }
}
