import { HttpRequest } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { PermissionsService } from '@vuestra/access/data-access';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import {
  provideI18nFeatureScope,
  TranslocoService,
  TranslocoTestingModule,
} from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto, ValuationDto } from '@vuestra/finances/api';
import de from '../../../i18n/de.json';
import en from '../../../i18n/en.json';
import { AccountsStore } from '../../accounts.store';
import { AccountDetails } from './account-details';

const ACCOUNT = {
  id: 'account-1',
  name: 'Household',
  type: 'DEPOSITORY',
  status: 'ACTIVE',
  balanceType: 'CASH',
  balance: 100,
  currency: 'EUR',
  myPermission: 'MANAGE',
} as unknown as AccountDto;

const VALUATIONS = [
  { id: 'v-1', kind: 'OPENING_ANCHOR', date: '2026-03-01', amount: 50 },
  { id: 'v-2', kind: 'RECONCILIATION', date: '2026-03-05', amount: 100 },
] as unknown as ValuationDto[];

const collection = (data: unknown[]) => ({
  data,
  meta: {
    count: data.length,
    filterCount: data.length,
    totalCount: data.length,
  },
});

/** Answers by the end of their path, empty for all others. */
const DATA: Record<string, unknown[]> = {
  '/accounts': [ACCOUNT],
  '/valuations': VALUATIONS,
};

/** Statuses of failing requests by the end of their path. */
type Failures = Record<string, number>;

describe('AccountDetails', () => {
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let slots: Record<'title' | 'description' | 'actions', HTMLElement>;
  let failures: Failures;

  /** Answers everything that is requested until the page is idle. */
  async function settle() {
    const http = TestBed.inject(HttpTestingController);
    const answer = setInterval(() => {
      const open = http.match((r: HttpRequest<unknown>) => !!r.url);
      for (const request of open.filter(({ cancelled }) => !cancelled)) {
        const path = new URL(request.request.url).pathname;
        const failure = Object.keys(failures).find(end => path.endsWith(end));
        if (failure) {
          request.flush(null, {
            status: failures[failure],
            statusText: 'Failed',
          });
        } else {
          const data = Object.entries(DATA).find(([end]) => path.endsWith(end));
          request.flush(collection(data?.[1] ?? []));
        }
      }
    });
    try {
      await settleFixture(fixture);
    } finally {
      clearInterval(answer);
    }
  }

  async function open(id: string, failing: Failures = {}) {
    failures = failing;
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/finances/accounts/${id}`, AccountDetails);
    fixture = harness.fixture;
    element = harness.routeNativeElement as HTMLElement;
    slots = {
      title: renderFeatureShellSlot('title'),
      description: renderFeatureShellSlot('description'),
      actions: renderFeatureShellSlot('actions'),
    };
    fixture.detectChanges();
    await settle();
  }

  const retry = () =>
    Array.from(element.querySelectorAll('button')).find(button =>
      button.textContent?.includes('Retry')
    );

  function expectNotFound() {
    expect(slots.title.textContent).toContain('Account not found');
    expect(slots.actions.querySelector('button')).toBeNull();
    expect(element.textContent).toContain('is not shared with you');
    expect(
      element.querySelector('a[href="/finances/accounts"]')?.textContent
    ).toContain('Back to the accounts');
    expect(element.querySelector('vx-card')).toBeNull();
    expect(element.querySelector('vx-api-error-box')).toBeNull();
  }

  beforeEach(() => {
    // jsdom has none, the chart observes its width
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    );
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, de: {} },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([
          {
            path: 'finances/accounts/:accountId',
            component: AccountDetails,
            // loads a language once it is used, as the routes of the app do
            providers: [
              provideI18nFeatureScope('finances', lang =>
                Promise.resolve(lang === 'de' ? de : en)
              ),
            ],
          },
        ]),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US', de: 'de-DE' } }),
        provideEnvironmentConfig({
          languages: ['en', 'de'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        AccountsStore,
        {
          provide: PermissionsService,
          useValue: { has: () => true },
        },
      ],
    });
  });

  afterEach(() => {
    slots.title.remove();
    slots.description.remove();
    slots.actions.remove();
    vi.unstubAllGlobals();
  });

  it('shows an account with its actions', async () => {
    await open('account-1');

    expect(slots.title.textContent).toContain('Household');
    expect(slots.actions.textContent).toContain('Add Transaction');
    expect(element.querySelector('vc-chart')).not.toBeNull();
    expect(element.querySelector('transaction-list')).not.toBeNull();
    expect(retry()).toBeUndefined();
  });

  it('changes its texts with the language', async () => {
    const summary = () =>
      element
        .querySelector('account-summary')
        ?.textContent?.replace(/\s+/g, ' ');
    const expectEnglish = () => {
      expect(slots.description.textContent).toBe('Bank account in EUR');
      expect(summary()).toContain('1 Reconciliation · 1 Opening balance');
      expect(summary()).toContain('Mar 5, 2026 · +€50.00');
      expect(summary()).toContain('Mar 1, 2026');
    };
    const transloco = TestBed.inject(TranslocoService);
    await open('account-1');
    expectEnglish();

    transloco.setActiveLang('de');
    await settle();

    expect(slots.description.textContent).toBe('Bankkonto in EUR');
    expect(summary()).toContain('1 Abgleich · 1 Eröffnungssaldo');
    expect(summary()).toContain('05.03.2026 · +50,00 €');
    expect(summary()).toContain('01.03.2026');

    transloco.setActiveLang('en');
    await settle();
    expectEnglish();
  });

  it.each([404, 400])(
    'offers only the way back for an account that is not listed (%i)',
    async status => {
      await open('unknown', { '/balances': status, '/transactions': status });

      expectNotFound();
    }
  );

  it('shows an account as not found once its balances answer 404', async () => {
    await open('account-1', { '/balances': 404, '/transactions': 404 });

    expectNotFound();
  });

  it('shows the error of the accounts and loads them again', async () => {
    await open('account-1', {
      '/accounts': 500,
      '/balances': 500,
      '/transactions': 500,
    });

    expect(element.querySelector('vx-api-error-box')?.textContent).toContain(
      '500'
    );
    expect(element.textContent).not.toContain('is not shared with you');
    expect(slots.actions.querySelector('button')).toBeNull();

    failures = {};
    retry()?.click();
    await settle();

    expect(slots.title.textContent).toContain('Household');
    expect(element.querySelector('vc-chart')).not.toBeNull();
    expect(element.querySelector('vx-api-error-box')).toBeNull();
  });

  it.each(['/balances', '/transactions'])(
    'keeps the account when %s fail and loads them again',
    async path => {
      await open('account-1', { [path]: 500 });

      expect(slots.title.textContent).toContain('Household');
      expect(element.querySelectorAll('vx-api-error-box')).toHaveLength(1);

      failures = {};
      retry()?.click();
      await settle();

      expect(element.querySelector('vx-api-error-box')).toBeNull();
      expect(element.querySelector('vc-chart')).not.toBeNull();
      expect(element.querySelector('transaction-list')).not.toBeNull();
    }
  );
});
