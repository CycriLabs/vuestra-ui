import {
  DividendMonthDto,
  DividendPaymentDto,
  DividendReportDto,
  DividendSyncDto,
} from '@eam-js/finances/api';

// Mock data of the dividends page until it is attached to the API: a
// quarterly IBM dividend and a yearly Allianz dividend, with data from the
// previous year up to the next one.

const NET_RATIO = 0.85;

interface MockDividend {
  securityId: string;
  ticker: string;
  name: string;
  quantity: number;
  amountPerShare: number;
  securityCurrency: string;
  /** Months of the year (1–12) the dividend is paid in. */
  months: number[];
  day: number;
}

const DIVIDENDS: MockDividend[] = [
  {
    securityId: 'ibm',
    ticker: 'IBM',
    name: 'International Business Machines',
    quantity: 10,
    amountPerShare: 1.68,
    securityCurrency: 'USD',
    months: [3, 6, 9, 12],
    day: 10,
  },
  {
    securityId: 'alv',
    ticker: 'ALV',
    name: 'Allianz SE',
    quantity: 5,
    amountPerShare: 15.4,
    securityCurrency: 'EUR',
    months: [5],
    day: 11,
  },
];

const pad = (value: number) => String(value).padStart(2, '0');
const round = (value: number) => Math.round(value * 100) / 100;

export function mockDividendReport(
  year: number,
  today = new Date()
): DividendReportDto {
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const availableYears = { from: currentYear - 1, to: currentYear + 1 };
  const available = year >= availableYears.from && year <= availableYears.to;

  const payments: DividendPaymentDto[] = available
    ? DIVIDENDS.flatMap(dividend =>
        dividend.months.map(month => {
          const paymentDate = `${year}-${pad(month)}-${pad(dividend.day)}`;
          const past =
            year < currentYear ||
            (year === currentYear &&
              (month < currentMonth ||
                (month === currentMonth && dividend.day <= today.getDate())));
          const gross = round(dividend.quantity * dividend.amountPerShare);
          return {
            month: `${year}-${pad(month)}`,
            type: past
              ? 'RECEIVED'
              : year > currentYear
                ? 'ESTIMATED'
                : 'ANNOUNCED',
            securityId: dividend.securityId,
            ticker: dividend.ticker,
            name: dividend.name,
            exDate: past ? undefined : `${year}-${pad(month)}-01`,
            paymentDate,
            quantity: dividend.quantity,
            amountPerShare: dividend.amountPerShare,
            securityCurrency: dividend.securityCurrency,
            net: round(gross * NET_RATIO),
            gross,
            netEstimated: false,
          } satisfies DividendPaymentDto;
        })
      ).sort((a, b) => a.paymentDate.localeCompare(b.paymentDate))
    : [];

  const sum = (month: string, received: boolean) => {
    const matching = payments.filter(
      payment =>
        payment.month === month && (payment.type === 'RECEIVED') === received
    );
    return {
      net: round(matching.reduce((total, payment) => total + payment.net, 0)),
      gross: round(
        matching.reduce((total, payment) => total + payment.gross, 0)
      ),
    };
  };

  const months: DividendMonthDto[] = Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${pad(index + 1)}`;
    if (!available) {
      return { month, status: 'UNAVAILABLE' };
    }
    if (
      year < currentYear ||
      (year === currentYear && index + 1 < currentMonth)
    ) {
      return { month, status: 'RECEIVED', received: sum(month, true) };
    }
    if (year === currentYear && index + 1 === currentMonth) {
      return {
        month,
        status: 'PARTIAL',
        received: sum(month, true),
        forecast: sum(month, false),
      };
    }
    return { month, status: 'FORECAST', forecast: sum(month, false) };
  });

  const total = (key: 'received' | 'forecast') => {
    const amounts = months.flatMap(month => month[key] ?? []);
    return amounts.length
      ? {
          net: round(amounts.reduce((sum, amount) => sum + amount.net, 0)),
          gross: round(amounts.reduce((sum, amount) => sum + amount.gross, 0)),
        }
      : undefined;
  };
  const received = total('received');
  const forecast = total('forecast');

  return {
    year,
    currency: 'EUR',
    availableYears,
    months,
    total: {
      received,
      forecast,
      sum:
        received || forecast
          ? {
              net: round((received?.net ?? 0) + (forecast?.net ?? 0)),
              gross: round((received?.gross ?? 0) + (forecast?.gross ?? 0)),
            }
          : undefined,
    },
    payments,
    securitiesWithoutData: [
      { securityId: 'vwce', ticker: 'VWCE', name: 'Vanguard FTSE All-World' },
    ],
    lastSyncAt: today.toISOString().slice(0, 19),
  };
}

export function mockDividendSync(
  status: DividendSyncDto['status'],
  startedAt = new Date()
): DividendSyncDto {
  const finished = status !== 'RUNNING';
  return {
    status,
    trigger: 'MANUAL',
    provider: 'alpha-vantage',
    force: false,
    startedAt: startedAt.toISOString().slice(0, 19),
    finishedAt: finished ? new Date().toISOString().slice(0, 19) : undefined,
    securities: 3,
    succeeded: finished ? 2 : 0,
    skipped: 0,
    failed: finished ? 1 : 0,
    created: finished ? 4 : 0,
    updated: 0,
    lastSuccessAt: finished ? new Date().toISOString().slice(0, 19) : undefined,
    failures: finished
      ? [{ securityId: 'vwce', ticker: 'VWCE', message: 'No dividend data' }]
      : [],
  };
}
