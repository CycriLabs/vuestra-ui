import { isoDate } from '@eam-js/components/calendar';
import {
  EarningsAnnouncementTiming,
  EarningsCalendarDto,
  EarningsEventDto,
  EarningsScope,
  EarningsSecurityDto,
  EarningsSyncDto,
  EarningsSyncStatus,
} from '@eam-js/finances/api';

// Mock data of the earnings page until it is attached to the API: quarterly
// earnings of a few watched and owned securities around today and two
// securities without earnings data.

interface MockSecurity extends EarningsSecurityDto {
  /** Day of the first month of each quarter the earnings are announced. */
  day: number;
  timing: EarningsAnnouncementTiming;
  eps: number;
  /** Quarterly revenue; missing if the provider has none. */
  revenue?: number;
  currency: string;
}

const SECURITIES: MockSecurity[] = [
  {
    securityId: 'aapl',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    isin: 'US0378331005',
    exchangeOperatingMic: 'XNAS',
    watched: true,
    owned: true,
    day: 30,
    timing: 'AFTER_MARKET_CLOSE',
    eps: 1.57,
    revenue: 94_040_000_000,
    currency: 'USD',
  },
  {
    securityId: 'msft',
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    isin: 'US5949181045',
    exchangeOperatingMic: 'XNAS',
    watched: true,
    owned: false,
    day: 28,
    timing: 'AFTER_MARKET_CLOSE',
    eps: 3.46,
    revenue: 76_440_000_000,
    currency: 'USD',
  },
  {
    securityId: 'sap',
    ticker: 'SAP',
    name: 'SAP SE',
    isin: 'DE0007164600',
    exchangeOperatingMic: 'XETR',
    watched: false,
    owned: true,
    day: 22,
    timing: 'AFTER_MARKET_CLOSE',
    eps: 1.5,
    revenue: 9_030_000_000,
    currency: 'EUR',
  },
  {
    securityId: 'alv',
    ticker: 'ALV',
    name: 'Allianz SE',
    isin: 'DE0008404005',
    exchangeOperatingMic: 'XETR',
    watched: false,
    owned: true,
    day: 8,
    timing: 'BEFORE_MARKET_OPEN',
    eps: 6.9,
    currency: 'EUR',
  },
  {
    securityId: 'nvda',
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    isin: 'US67066G1040',
    exchangeOperatingMic: 'XNAS',
    watched: true,
    owned: false,
    day: 20,
    timing: 'UNKNOWN',
    eps: 1.05,
    revenue: 46_740_000_000,
    currency: 'USD',
  },
];

const WITHOUT_DATA: EarningsSecurityDto[] = [
  {
    securityId: 'vwce',
    ticker: 'VWCE',
    name: 'Vanguard FTSE All-World UCITS ETF',
    isin: 'IE00BK5BQT80',
    exchangeOperatingMic: 'XETR',
    watched: false,
    owned: true,
  },
  {
    securityId: 'rheinmetall',
    ticker: 'RHM',
    name: 'Rheinmetall AG',
    isin: 'DE0007030033',
    exchangeOperatingMic: 'XETR',
    watched: true,
    owned: false,
  },
];

const round = (value: number) => Math.round(value * 100) / 100;

function inScope(security: EarningsSecurityDto, scope: EarningsScope) {
  return (
    scope === 'ALL' ||
    (scope === 'WATCHED' && security.watched) ||
    (scope === 'OWNED' && security.owned)
  );
}

function mockEvent(
  security: MockSecurity,
  date: Date,
  today: string,
  index: number
): EarningsEventDto {
  const { timing, eps, revenue } = security;
  const announcementDate = isoDate(date);
  const reported = announcementDate < today;
  // the quarter before the announcement
  const periodEnd = new Date(date.getFullYear(), date.getMonth(), 0);
  const quarter = Math.floor(periodEnd.getMonth() / 3) + 1;
  // some surprises are negative, some estimates and revenues are missing
  const factor = 1 + ((index % 5) - 1.5) * 0.03;
  const estimatedEps = index % 7 === 6 ? null : eps;
  const reportedEps = reported ? round(eps * factor) : null;
  const surprise =
    estimatedEps !== null && reportedEps !== null
      ? round(reportedEps - estimatedEps)
      : null;
  return {
    securityId: security.securityId,
    ticker: security.ticker,
    name: security.name,
    isin: security.isin,
    exchangeOperatingMic: security.exchangeOperatingMic,
    watched: security.watched,
    owned: security.owned,
    currency: security.currency,
    id: `${security.securityId}-${announcementDate}`,
    fiscalPeriod:
      security.securityId === 'nvda'
        ? null
        : `Q${quarter} ${periodEnd.getFullYear()}`,
    fiscalYear: periodEnd.getFullYear(),
    fiscalQuarter: quarter,
    fiscalPeriodEnd: isoDate(periodEnd),
    announcementDate,
    announcementTiming: timing,
    status: reported ? 'REPORTED' : 'UPCOMING',
    estimatedEps,
    reportedEps,
    surprise,
    surprisePercent:
      surprise !== null && estimatedEps
        ? round((surprise / estimatedEps) * 100)
        : null,
    estimatedRevenue: revenue ?? null,
    reportedRevenue: revenue && reported ? round(revenue * factor) : null,
  };
}

/** Earnings calendar of the mock securities of the scope in the range. */
export function mockEarningsCalendar(
  from: string,
  to: string,
  scope: EarningsScope,
  lastSuccessAt: string | null,
  now = new Date()
): EarningsCalendarDto {
  const today = isoDate(now);
  const securities = SECURITIES.filter(security => inScope(security, scope));
  const events: EarningsEventDto[] = [];
  // quarterly announcements from a year ago to a year ahead
  for (let quarter = -4; quarter <= 4; quarter++) {
    securities.forEach((security, index) => {
      const firstMonth = Math.floor(now.getMonth() / 3) * 3 + quarter * 3;
      const date = new Date(now.getFullYear(), firstMonth, security.day);
      const announcementDate = isoDate(date);
      if (announcementDate >= from && announcementDate <= to) {
        events.push(mockEvent(security, date, today, index + quarter + 4));
      }
    });
  }
  events.sort((a, b) => a.announcementDate.localeCompare(b.announcementDate));
  return {
    from,
    to,
    scope,
    events,
    securitiesWithoutData: WITHOUT_DATA.filter(security =>
      inScope(security, scope)
    ),
    lastSuccessAt,
  };
}

export function mockEarningsSync(
  status: EarningsSyncStatus,
  startedAt: Date
): EarningsSyncDto {
  const running = status === 'RUNNING';
  return {
    status,
    trigger: 'MANUAL',
    provider: 'eulerpool',
    force: false,
    startedAt: startedAt.toISOString().slice(0, 19),
    finishedAt: running ? null : new Date().toISOString().slice(0, 19),
    securities: SECURITIES.length + WITHOUT_DATA.length,
    succeeded: running ? 0 : SECURITIES.length,
    skipped: 0,
    failed: running ? 0 : WITHOUT_DATA.length,
    created: 0,
    updated: running ? 0 : SECURITIES.length * 2,
    lastSuccessAt: running ? null : new Date().toISOString().slice(0, 19),
    error: null,
    failures: running
      ? []
      : WITHOUT_DATA.map(security => ({
          securityId: security.securityId,
          ticker: security.ticker,
          message: 'No earnings data',
        })),
  };
}
