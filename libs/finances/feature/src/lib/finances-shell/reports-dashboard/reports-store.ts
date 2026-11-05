import { computed, inject, Injectable } from '@angular/core';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { format, parse } from '@vuestra/core/time';
import {
  IncomeStatementDto,
  NetWorthDto,
  ReportParams,
} from '@vuestra/finances/api';
import { REPORTS_KEYS, ReportsApiService } from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import {
  matchingPreset,
  netWorthInterval,
  presetPeriod,
  ReportPeriod,
  ReportPreset,
} from './report-period';

const DATE_FORMAT = 'yyyy-MM-dd';
const DEFAULT_PRESET: ReportPreset = 'this-year';

function dateParam(fallback: (period: ReportPeriod) => Date) {
  return {
    parse: (value: string | null) =>
      value
        ? parse(value, DATE_FORMAT, new Date())
        : fallback(presetPeriod(DEFAULT_PRESET, new Date())),
    stringify: (value: Date) => format(value, DATE_FORMAT),
  };
}

@Injectable()
export class ReportsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(ReportsApiService);

  private readonly start = linkedQueryParam<Date>(
    'from',
    dateParam(period => period.start)
  );
  private readonly end = linkedQueryParam<Date>(
    'to',
    dateParam(period => period.end)
  );

  readonly period = computed<ReportPeriod>(() => ({
    start: this.start(),
    end: this.end(),
  }));
  readonly preset = computed(() => matchingPreset(this.period(), new Date()));

  private readonly params = computed<ReportParams>(() => ({
    startDate: format(this.start(), DATE_FORMAT),
    endDate: format(this.end(), DATE_FORMAT),
  }));
  private readonly netWorthParams = computed<ReportParams>(() => ({
    ...this.params(),
    interval: netWorthInterval(this.period()),
  }));

  readonly incomeStatementQuery = injectQuery(() => ({
    queryKey: REPORTS_KEYS.incomeStatement(this.params()),
    queryFn: () =>
      lastValueFrom(this.service.readIncomeStatement(this.params())),
    placeholderData: (previous: IncomeStatementDto | undefined) => previous,
  }));
  readonly netWorthQuery = injectQuery(() => ({
    queryKey: REPORTS_KEYS.netWorth(this.netWorthParams()),
    queryFn: () =>
      lastValueFrom(this.service.readNetWorth(this.netWorthParams())),
    placeholderData: (previous: NetWorthDto | undefined) => previous,
  }));

  selectPreset(preset: ReportPreset) {
    this.setPeriod(presetPeriod(preset, new Date()));
  }

  setPeriod({ start, end }: ReportPeriod) {
    this.start.set(start);
    this.end.set(end);
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: REPORTS_KEYS.all() });
  }
}
