import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18N_SCOPE, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DividendMonthDto, DividendMonthStatus } from '@vuestra/finances/api';
import { DividendChart } from './dividend-chart';

function month(
  index: number,
  status: DividendMonthStatus,
  received?: number,
  forecast?: number
): DividendMonthDto {
  const amount = (gross?: number) =>
    gross === undefined ? undefined : { gross, net: gross / 2 };
  return {
    month: `2026-${String(index + 1).padStart(2, '0')}`,
    status,
    received: amount(received),
    forecast: amount(forecast),
  };
}

// Jan and Feb without data, Mar to Sep received, Oct partial, Nov and Dec
// forecast
const MONTHS: DividendMonthDto[] = [
  month(0, 'UNAVAILABLE'),
  month(1, 'UNAVAILABLE'),
  ...[2, 3, 4, 5, 6, 7, 8].map(index => month(index, 'RECEIVED', 10 * index)),
  month(9, 'PARTIAL', 20, 30),
  month(10, 'FORECAST', undefined, 40),
  month(11, 'FORECAST', undefined, 50),
];

describe('DividendChart', () => {
  let fixture: ComponentFixture<DividendChart>;
  let clicked: string[];

  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        DividendChart,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            'finances/en': {
              'sec-dividends': {
                chart: {
                  label: 'Dividends per month',
                  received: 'Received',
                  forecast: 'Forecast',
                  total: 'Total',
                  'no-data': 'No data',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        { provide: I18N_SCOPE, useValue: 'finances' },
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    fixture = TestBed.createComponent(DividendChart);
    fixture.componentRef.setInput('months', MONTHS);
    fixture.componentRef.setInput('currency', 'EUR');
    clicked = [];
    fixture.componentInstance.monthClick.subscribe(month =>
      clicked.push(month)
    );
    await fixture.whenStable();
  });

  const element = () => fixture.nativeElement as HTMLElement;
  const bars = () => [...element().querySelectorAll('g[clip-path] rect')];
  const svg = () => element().querySelector('svg') as SVGElement;
  // 12 categories of 60px between the left padding of 60px and the right one
  // of 20px of the 800px wide chart
  const mouse = async (type: string, index: number) => {
    svg().getBoundingClientRect = () => new DOMRect(0, 0, 800, 280);
    svg().dispatchEvent(
      new MouseEvent(type, {
        clientX: 60 + index * 60 + 30,
        clientY: 100,
        bubbles: true,
      })
    );
    await fixture.whenStable();
  };
  const tooltip = () =>
    element().querySelector('[role="tooltip"]')?.textContent ?? '';

  it('shows received bars solid and forecast bars hatched', () => {
    const hatch = element().querySelector('pattern')?.id;
    const fills = bars().map(bar => bar.getAttribute('fill'));

    // 8 received (Mar to Oct) and 3 forecast (Oct to Dec) bars
    expect(fills.filter(fill => fill === '#4CAF50')).toHaveLength(8);
    expect(fills.filter(fill => fill === `url(#${hatch})`)).toHaveLength(3);
  });

  it('shows months without data muted instead of as zero', () => {
    expect(element().querySelectorAll('rect.unavailable')).toHaveLength(2);
    expect(element().querySelector('.unavailable-label')?.textContent).toMatch(
      /No data/
    );
  });

  it('labels the months and the legend', () => {
    const labels = [...element().querySelectorAll('text')].map(text =>
      text.textContent?.trim()
    );
    expect(labels).toEqual(expect.arrayContaining(['Jan', 'Jun', 'Dec']));
    expect(
      element().querySelector('[data-test="legend"]')?.textContent
    ).toMatch(/Received\s*Forecast\s*No data/);
  });

  it('shows received, forecast and total of a month in the tooltip', async () => {
    await mouse('mousemove', 9);

    expect(tooltip()).toMatch(/Oct/);
    expect(tooltip()).toMatch(/Received\s*€10\.00/);
    expect(tooltip()).toMatch(/Forecast\s*€15\.00/);
    expect(tooltip()).toMatch(/Total\s*€25\.00/);
  });

  it('shows the gross amounts', async () => {
    fixture.componentRef.setInput('mode', 'gross');
    fixture.componentRef.setInput('currency', 'USD');
    await mouse('mousemove', 9);

    expect(tooltip()).toMatch(/Received\s*\$20\.00/);
    expect(tooltip()).toMatch(/Total\s*\$50\.00/);
  });

  it('emits the clicked month', async () => {
    await mouse('click', 3);

    expect(clicked).toEqual(['2026-04']);
  });
});
