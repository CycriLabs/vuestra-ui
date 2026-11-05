import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpConfiguration, MODULE_CONFIGS } from '@vuestra/core/http';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { EarningsEventDto } from '@vuestra/finances/api';
import { EarningsEventList } from './earnings-event-list';

function earningsEvent(event: Partial<EarningsEventDto>): EarningsEventDto {
  return {
    id: 'aapl-2026-q3',
    securityId: 'aapl',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    isin: 'US0378331005',
    exchangeOperatingMic: 'XNAS',
    watched: true,
    owned: false,
    fiscalPeriod: 'Q3 2026',
    fiscalYear: 2026,
    fiscalQuarter: 3,
    fiscalPeriodEnd: '2026-06-27',
    announcementDate: '2026-07-30',
    announcementTiming: 'AFTER_MARKET_CLOSE',
    status: 'REPORTED',
    estimatedEps: 1.43,
    reportedEps: 1.57,
    surprise: 0.14,
    surprisePercent: 9.79,
    estimatedRevenue: 89_300_000_000,
    reportedRevenue: 94_040_000_000,
    currency: 'USD',
    ...event,
  };
}

const EVENTS: EarningsEventDto[] = [
  earningsEvent({}),
  earningsEvent({
    id: 'msft-2026-q4',
    securityId: 'msft',
    ticker: 'MSFT',
    name: 'Microsoft',
    isin: null,
    owned: true,
    watched: true,
    fiscalPeriod: null,
    fiscalPeriodEnd: '2026-06-30',
    announcementDate: '2026-07-30',
    announcementTiming: 'UNKNOWN',
    estimatedEps: 3.35,
    reportedEps: 3.2,
    surprise: -0.15,
    surprisePercent: -4.48,
    estimatedRevenue: null,
    reportedRevenue: null,
  }),
  earningsEvent({
    id: 'sap-2026-q3',
    securityId: 'sap',
    ticker: 'SAP',
    name: 'SAP SE',
    isin: 'DE0007164600',
    watched: false,
    owned: true,
    fiscalPeriod: null,
    fiscalPeriodEnd: null,
    announcementDate: '2026-10-21',
    announcementTiming: 'BEFORE_MARKET_OPEN',
    estimatedEps: null,
    reportedEps: null,
    surprise: null,
    surprisePercent: null,
    estimatedRevenue: null,
    reportedRevenue: null,
    currency: 'EUR',
  }),
  earningsEvent({
    id: 'aapl-2026-q4',
    announcementDate: '2026-10-29',
    fiscalPeriod: 'Q4 2026',
    status: 'UPCOMING',
    estimatedEps: 1.76,
    reportedEps: null,
    surprise: null,
    surprisePercent: null,
    estimatedRevenue: 101_500_000_000,
    reportedRevenue: null,
  }),
];

describe('EarningsEventList', () => {
  let fixture: ComponentFixture<EarningsEventList>;

  const element = () => fixture.nativeElement as HTMLElement;
  const text = (node: Element | null | undefined) =>
    node?.textContent?.replace(/\s+/g, ' ').trim();
  const events = () =>
    [...element().querySelectorAll('[data-test="event"]')].map(row => ({
      ticker: text(row.querySelector('[data-test="ticker"]')),
      field: (name: string) => text(row.querySelector(`[data-test="${name}"]`)),
      has: (name: string) => !!row.querySelector(`[data-test="${name}"]`),
      surprise: row.querySelector('[data-test="surprise"]'),
    }));

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        EarningsEventList,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: {
                'sec-earnings': {
                  list: {
                    sections: { REPORTED: 'Historical', UPCOMING: 'Upcoming' },
                    statuses: { REPORTED: 'Reported', UPCOMING: 'Estimate' },
                    timings: {
                      BEFORE_MARKET_OPEN: 'Before market open',
                      DURING_MARKET_HOURS: 'During market hours',
                      AFTER_MARKET_CLOSE: 'After market close',
                      UNKNOWN: 'Time unknown',
                    },
                    'quarter-ending': 'Quarter ending {{date}}',
                    'fiscal-period-unknown': 'Fiscal period n/a',
                    watched: 'Watched',
                    owned: 'Owned',
                    'eps-estimate': 'EPS estimate',
                    'eps-reported': 'EPS reported',
                    surprise: 'Surprise',
                    'revenue-estimate': 'Revenue estimate',
                    'revenue-reported': 'Revenue reported',
                    pending: 'pending',
                    'n-a': 'n/a',
                    none: 'No earnings events',
                  },
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
      ],
    });
    fixture = TestBed.createComponent(EarningsEventList);
    fixture.componentRef.setInput('events', EVENTS);
    await fixture.whenStable();
  });

  it('separates the historical from the upcoming events', () => {
    const historical = element().querySelector(
      '[data-test="section-REPORTED"]'
    );
    const upcoming = element().querySelector('[data-test="section-UPCOMING"]');

    expect(text(historical?.querySelector('h2'))).toBe('Historical');
    expect(historical?.querySelectorAll('[data-test="event"]').length).toBe(3);
    expect(text(upcoming?.querySelector('h2'))).toBe('Upcoming');
    expect(upcoming?.querySelectorAll('[data-test="event"]').length).toBe(1);
  });

  it('groups the events by month and day', () => {
    expect(
      [...element().querySelectorAll('[data-test="month"]')].map(text)
    ).toEqual(['July 2026', 'October 2026', 'October 2026']);
    expect(element().querySelectorAll('[data-test="day"]').length).toBe(3);
  });

  it('shows the security, fiscal period, timing and tags', () => {
    const [apple, microsoft, sap] = events();

    expect(apple.ticker).toBe('AAPL');
    expect(apple.field('isin')).toBe('US0378331005');
    expect(apple.field('fiscal-period')).toBe('Q3 2026');
    expect(apple.field('timing')).toMatch(/After market close$/);
    expect(apple.field('status')).toBe('Reported');
    expect(apple.has('watched')).toBe(true);
    expect(apple.has('owned')).toBe(false);

    expect(microsoft.has('isin')).toBe(false);
    expect(microsoft.field('fiscal-period')).toBe(
      'Quarter ending Jun 30, 2026'
    );
    expect(microsoft.field('timing')).toMatch(/Time unknown$/);
    expect(microsoft.has('owned')).toBe(true);

    expect(sap.field('fiscal-period')).toBe('Fiscal period n/a');
    expect(sap.field('timing')).toMatch(/Before market open$/);
  });

  it('shows the EPS with a coloured surprise', () => {
    const [apple, microsoft] = events();

    expect(apple.field('eps-estimate')).toBe('$1.43');
    expect(apple.field('eps-reported')).toBe('$1.57');
    expect(apple.field('surprise')).toBe('+$0.14 (+9.79%)');
    expect(apple.surprise?.classList).toContain('text-success');

    expect(microsoft.field('surprise')).toBe('-$0.15 (-4.48%)');
    expect(microsoft.surprise?.classList).toContain('text-destructive');
  });

  it('shows n/a for unavailable values', () => {
    const sap = events()[2];

    expect(sap.field('eps-estimate')).toBe('n/a');
    expect(sap.field('eps-reported')).toBe('n/a');
    expect(sap.field('surprise')).toBe('n/a');
    expect(sap.has('revenue-estimate')).toBe(false);
  });

  it('shows the revenue compactly if known', () => {
    const [apple, microsoft] = events();

    expect(apple.field('revenue-estimate')).toBe('$89.3B');
    expect(apple.field('revenue-reported')).toBe('$94.04B');
    expect(microsoft.has('revenue-estimate')).toBe(false);
  });

  it('labels the values of upcoming events as estimates', () => {
    const upcoming = events()[3];

    expect(upcoming.field('status')).toBe('Estimate');
    expect(upcoming.field('eps-estimate')).toBe('$1.76');
    expect(upcoming.field('eps-reported')).toBe('pending');
    expect(upcoming.field('surprise')).toBe('pending');
    expect(upcoming.field('revenue-estimate')).toBe('$101.5B');
  });

  it('shows that there are no events', async () => {
    fixture.componentRef.setInput('events', []);
    await fixture.whenStable();

    expect(text(element().querySelector('[data-test="none"]'))).toBe(
      'No earnings events'
    );
  });
});
