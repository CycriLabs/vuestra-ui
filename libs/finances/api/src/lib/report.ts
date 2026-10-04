export const ReportIntervals = ['DAY', 'WEEK', 'MONTH'] as const;

export type ReportInterval = (typeof ReportIntervals)[number];

export interface ReportTotalDto {
  id?: string;
  name: string;
  income: number;
  expense: number;
  children?: ReportTotalDto[];
}

export interface IncomeStatementDto {
  startDate: string;
  endDate: string;
  currency: string;
  income: number;
  expense: number;
  net: number;
  savingsRate: number;
  categories: ReportTotalDto[];
  merchants: ReportTotalDto[];
  accounts: ReportTotalDto[];
  tags: ReportTotalDto[];
}

export interface NetWorthPointDto {
  date: string;
  assets: number;
  liabilities: number;
  netWorth: number;
}

export interface NetWorthDto {
  currency: string;
  interval: ReportInterval;
  points: NetWorthPointDto[];
}

export interface ReportParams {
  startDate: string;
  endDate: string;
  /** Defaults to the configured reporting currency. */
  currency?: string;
  /** Only used by the net worth report. */
  interval?: ReportInterval;
}
