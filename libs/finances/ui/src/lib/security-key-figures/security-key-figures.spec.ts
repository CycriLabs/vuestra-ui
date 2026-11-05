import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { SecurityFundamentalsDto } from '@vuestra/finances/api';
import {
  SecurityKeyFigure,
  SecurityKeyFigures,
  SecurityKeyFigureValues,
} from './security-key-figures';

const FUNDAMENTALS: SecurityFundamentalsDto = {
  securityId: 'security-1',
  provider: 'yahoo',
  symbol: 'AAPL',
  currency: 'USD',
  marketCap: 3_450_000_000_000,
  trailingPe: 35.123,
  priceToBook: 52.5,
  dividendYield: 0.0044,
  trailingEps: 6.08,
  retrievedAt: '2026-10-20T08:30:00Z',
};

const TRANSLATIONS = {
  'sec-investments': {
    'not-available': 'n/a',
    figures: {
      marketCap: 'Market cap',
      trailingPe: 'P/E (trailing)',
      priceToBook: 'Price/book',
      dividendYield: 'Dividend yield',
      trailingEps: 'EPS (trailing)',
      retrievedAt: 'Retrieved',
      beta: 'Beta',
    },
  },
};

describe('SecurityKeyFigures', () => {
  let fixture: ComponentFixture<SecurityKeyFigures>;

  const figures = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('dl > div')
    ).map(figure => [
      figure.querySelector('dt')?.textContent?.trim(),
      figure.querySelector('dd')?.textContent?.trim(),
    ]);

  async function create(
    fundamentals: SecurityKeyFigureValues,
    keyFigures?: SecurityKeyFigure[]
  ) {
    TestBed.configureTestingModule({
      imports: [
        SecurityKeyFigures,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: TRANSLATIONS } },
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
    fixture = TestBed.createComponent(SecurityKeyFigures);
    fixture.componentRef.setInput('fundamentals', fundamentals);
    if (keyFigures) {
      fixture.componentRef.setInput('figures', keyFigures);
    }
    await fixture.whenStable();
  }

  it('shows the default figures formatted with the app locale', async () => {
    await create(FUNDAMENTALS);

    expect(figures()).toEqual([
      ['Market cap', '$3.45T'],
      ['P/E (trailing)', '35.12'],
      ['Price/book', '52.50'],
      ['Dividend yield', '0.44%'],
      ['EPS (trailing)', '$6.08'],
      ['Retrieved', 'Oct 20, 2026, 8:30 AM'],
    ]);
  });

  it('shows missing figures as not available', async () => {
    await create({
      securityId: 'security-1',
      provider: 'yahoo',
      symbol: 'AAPL',
      retrievedAt: '',
    });

    expect(figures().map(([, value]) => value)).toEqual(Array(6).fill('n/a'));
  });

  it('shows amounts as plain numbers without a currency', async () => {
    await create({ ...FUNDAMENTALS, currency: undefined });

    expect(figures()[0]).toEqual(['Market cap', '3.45T']);
    expect(figures()[4]).toEqual(['EPS (trailing)', '6.08']);
  });

  it('shows the key figures of a watched security', async () => {
    await create({
      marketCap: null,
      trailingPe: null,
      priceToBook: null,
      dividendYield: 0.0158,
      trailingEps: null,
      currency: null,
      retrievedAt: '2026-10-17T05:00:00Z',
    });

    expect(figures()).toEqual([
      ['Market cap', 'n/a'],
      ['P/E (trailing)', 'n/a'],
      ['Price/book', 'n/a'],
      ['Dividend yield', '1.58%'],
      ['EPS (trailing)', 'n/a'],
      ['Retrieved', 'Oct 17, 2026, 5:00 AM'],
    ]);
  });

  it('shows the configured figures', async () => {
    await create({ ...FUNDAMENTALS, beta: 1.2 }, [
      { key: 'beta', label: 'figures.beta', format: 'ratio' },
      { key: 'marketCap', label: 'figures.marketCap', format: 'compact' },
    ]);

    expect(figures()).toEqual([
      ['Beta', '1.20'],
      ['Market cap', '$3.45T'],
    ]);
  });
});
