import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DividendReportDto } from '@vuestra/finances/api';
import { DividendSummary } from './dividend-summary';

const REPORT: DividendReportDto = {
  year: 2026,
  currency: 'EUR',
  availableYears: { from: 2025, to: 2027 },
  months: [],
  total: {
    received: { net: 30, gross: 40 },
    forecast: { net: 15, gross: 20 },
    sum: { net: 45, gross: 60 },
  },
  payments: [],
  securitiesWithoutData: [
    { securityId: 'alv', ticker: 'ALV', name: 'Allianz SE' },
  ],
  lastSyncAt: '2026-10-26T06:00:00',
};

describe('DividendSummary', () => {
  let fixture: ComponentFixture<DividendSummary>;

  const text = (name: string) =>
    (fixture.nativeElement as HTMLElement)
      .querySelector(`[data-test="${name}"]`)
      ?.textContent?.trim();

  async function create(report: DividendReportDto, mode?: 'net' | 'gross') {
    TestBed.configureTestingModule({
      imports: [
        DividendSummary,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: {
                'sec-dividends': {
                  summary: {
                    total: 'Dividends {{year}}',
                    'no-data': 'No data',
                    received: 'Received',
                    forecast: 'Forecast',
                    'without-data': 'No dividend data:',
                    'last-sync': 'Synchronized {{date}}',
                    'never-synced': 'Not synchronized yet',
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
        provideL10n({
          langToLocaleMapping: { en: 'en-US' },
          localeConfig: { global: { date: { timeZone: 'UTC' } } },
        }),
      ],
    });
    fixture = TestBed.createComponent(DividendSummary);
    fixture.componentRef.setInput('report', report);
    if (mode) {
      fixture.componentRef.setInput('mode', mode);
    }
    await fixture.whenStable();
  }

  it('shows the net total split into received and forecast', async () => {
    await create(REPORT);

    expect(fixture.nativeElement.textContent).toMatch(/Dividends 2026/);
    expect(text('total')).toBe('€45.00');
    expect(text('received')).toBe('€30.00');
    expect(text('forecast')).toBe('€15.00');
  });

  it('shows the gross amounts', async () => {
    await create(REPORT, 'gross');

    expect(text('total')).toBe('€60.00');
    expect(text('received')).toBe('€40.00');
    expect(text('forecast')).toBe('€20.00');
  });

  it('shows no data instead of zero for a year without data', async () => {
    await create({ ...REPORT, total: {}, securitiesWithoutData: [] });

    expect(text('total')).toBe('No data');
    expect(text('received')).toBe('–');
    expect(text('forecast')).toBe('–');
  });

  it('lists the held securities without dividend data', async () => {
    await create(REPORT);

    expect(text('without-data')).toMatch(
      /No dividend data:\s*Allianz SE \(ALV\)/
    );
  });

  it('shows no hint if all held securities have data', async () => {
    await create({ ...REPORT, securitiesWithoutData: [] });

    expect(text('without-data')).toBeUndefined();
  });

  it('shows the last synchronization', async () => {
    await create(REPORT);

    expect(text('last-sync')).toMatch(/Synchronized Oct 26, 2026/);
  });

  it('shows that the data was never synchronized', async () => {
    await create({ ...REPORT, lastSyncAt: undefined });

    expect(text('last-sync')).toBe('Not synchronized yet');
  });
});
