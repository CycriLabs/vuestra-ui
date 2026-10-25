import { Component, inject, input, model } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { HttpConfiguration, MODULE_CONFIGS } from '@eam-js/core/http';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import en from '../../../i18n/en.json';
import { DividendsDashboard } from './dividends-dashboard';

const CURRENT_YEAR = new Date().getFullYear();

// The radio group and button import each other, which the JIT compiler of the
// tests can't resolve; the page uses these stand-ins instead.
@Component({ selector: 'vx-radio-group', template: '<ng-content />' })
class RadioGroupStub {
  readonly value = model<string | null>(null);
  readonly ariaLabelledby = input<string>();
  readonly orientation = input<string>();
}

@Component({
  selector: 'vx-radio-button',
  template: '<ng-content />',
  host: { '(click)': 'group.value.set(value())' },
})
class RadioButtonStub {
  protected readonly group = inject(RadioGroupStub);
  readonly value = input<string>();
}

describe('DividendsDashboard', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;

  const query = (name: string) =>
    element.querySelector<HTMLElement>(`[data-test="${name}"]`);
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const url = () => TestBed.inject(Router).url;

  async function open(path: string) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, DividendsDashboard);
    element = harness.routeNativeElement as HTMLElement;
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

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
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideRouter([{ path: 'dividends', component: DividendsDashboard }]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        HttpConfiguration,
        {
          provide: MODULE_CONFIGS,
          useValue: { moduleName: 'api', url: 'http://localhost:3333' },
          multi: true,
        },
      ],
    });
    TestBed.overrideComponent(DividendsDashboard, {
      remove: { imports: [RadioGroup, RadioButton] },
      add: { imports: [RadioGroupStub, RadioButtonStub] },
    });
    await TestBed.compileComponents();
  });

  it('shows the dividends of the current year', async () => {
    await open('/dividends');

    expect(query('year')?.textContent).toContain(String(CURRENT_YEAR));
    expect(element.querySelector('dividend-chart')).not.toBeNull();
    expect(text()).toContain(`Dividends ${CURRENT_YEAR}`);
    expect(element.querySelectorAll('[data-test="payment"]').length).toBe(5);
  });

  it('switches the year with the year in the query', async () => {
    await open('/dividends');

    query('previous')?.click();
    await harness.fixture.whenStable();

    expect(url()).toBe(`/dividends?year=${CURRENT_YEAR - 1}`);
    expect(query('year')?.textContent).toContain(String(CURRENT_YEAR - 1));
    // the first year with data
    expect((query('previous') as HTMLButtonElement).disabled).toBe(true);
  });

  it('opens the year of the query', async () => {
    await open(`/dividends?year=${CURRENT_YEAR + 1}`);

    expect(query('year')?.textContent).toContain(String(CURRENT_YEAR + 1));
    expect((query('next') as HTMLButtonElement).disabled).toBe(true);
    expect(text()).toContain('Estimated');
  });

  it('switches between net and gross amounts', async () => {
    await open('/dividends');
    const total = () => query('total')?.textContent?.trim();
    const net = total();

    element.querySelectorAll<HTMLElement>('vx-radio-button')[1].click();
    await harness.fixture.whenStable();

    expect(total()).not.toBe(net);
  });

  it('shows the held securities without dividend data', async () => {
    await open('/dividends');

    expect(query('without-data')?.textContent).toContain('VWCE');
  });

  it('synchronizes the dividends', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    try {
      await open('/dividends');

      query('synchronize')?.click();
      await harness.fixture.whenStable();
      expect(query('sync-state')?.textContent).toContain('Synchronizing');

      vi.runAllTimers();
      await harness.fixture.whenStable();
      expect(query('sync-state')?.textContent).toContain(
        'Partially synchronized'
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
