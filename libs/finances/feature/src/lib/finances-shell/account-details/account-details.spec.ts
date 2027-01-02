import { HttpBackend, HttpRequest } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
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
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import {
  provideI18nFeatureScope,
  TranslocoService,
  TranslocoTestingModule,
} from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import {
  AccountDto,
  TransactionDto,
  ValuationDto,
} from '@vuestra/finances/api';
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

const OTHER_ACCOUNT = { ...ACCOUNT, id: 'account-2', name: 'Holidays' };

const VALUATIONS = [
  { id: 'v-1', kind: 'OPENING_ANCHOR', date: '2026-03-01', amount: 50 },
  { id: 'v-2', kind: 'RECONCILIATION', date: '2026-03-05', amount: 100 },
] as unknown as ValuationDto[];

const DRAFT = {
  id: 't-1',
  accountId: 'account-1',
  kind: 'STANDARD',
  status: 'DRAFT',
  description: 'Bakery',
  amount: -12,
  date: '2026-03-05',
  currency: 'EUR',
  items: [],
} as unknown as TransactionDto;

const collection = (data: unknown[], totalCount = data.length) => ({
  data,
  meta: { count: data.length, filterCount: totalCount, totalCount },
});

/** Answers by the end of their path, empty for all others. */
const DATA: Record<string, unknown[]> = {
  '/accounts': [ACCOUNT, OTHER_ACCOUNT],
  '/valuations': VALUATIONS,
  '/transactions': [DRAFT],
};

/** Statuses of failing requests by the end of their path. */
type Failures = Record<string, number>;

describe('AccountDetails', () => {
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let slots: Record<'title' | 'description' | 'actions', HTMLElement>;
  let failures: Failures;
  let harness: RouterTestingHarness;
  /** Whether the test answers the requests of the transactions itself. */
  let holdTransactions: boolean;

  const isTransactions = ({ url }: HttpRequest<unknown>) =>
    url.endsWith('/transactions');

  /** Answers everything that is requested while the function runs. */
  async function answering<T>(run: () => Promise<T>): Promise<T> {
    const http = TestBed.inject(HttpTestingController);
    const answer = setInterval(() => {
      const open = http.match(
        (r: HttpRequest<unknown>) => !(holdTransactions && isTransactions(r))
      );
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
      return await run();
    } finally {
      clearInterval(answer);
    }
  }

  /** Answers everything that is requested until the page is idle. */
  const settle = () => answering(() => settleFixture(fixture));

  async function open(id: string, failing: Failures = {}) {
    await navigate(id, failing);
    await settle();
  }

  async function navigate(id: string, failing: Failures = {}) {
    failures = failing;
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/finances/accounts/${id}`, AccountDetails);
    fixture = harness.fixture;
    element = harness.routeNativeElement as HTMLElement;
    slots = {
      title: renderFeatureShellSlot('title'),
      description: renderFeatureShellSlot('description'),
      actions: renderFeatureShellSlot('actions'),
    };
    fixture.detectChanges();
  }

  const retry = () =>
    Array.from(element.querySelectorAll('button')).find(button =>
      button.textContent?.includes('Retry')
    );

  const applyDraft = () =>
    element.querySelector<HTMLButtonElement>('[aria-label="Apply draft"]');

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
    holdTransactions = false;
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
          langs: {
            en: {
              paginator: {
                emptyRange: '0 of {{total}}',
                nextPage: 'Next page',
                range: '{{start}} - {{end}} of {{total}}',
              },
            },
            de: {},
          },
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

  it('loads everything once again after a draft is applied', async () => {
    await open('account-1?transaction=t-1');
    const requests = vi.spyOn(TestBed.inject(HttpBackend), 'handle');

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(applyDraft()).not.toBeNull();
    });
    await settle();
    requests.mockClear();
    applyDraft()?.click();
    await settle();

    const ends = requests.mock.calls.map(([{ url }]) => url.split('/').pop());
    expect(ends.toSorted()).toEqual([
      'accounts',
      'apply-draft-transaction',
      'balances',
      'receipts',
      'transactions',
    ]);
  });

  describe('paginator', () => {
    const paginator = () => element.querySelector('vx-paginator');
    const skeleton = () => element.querySelector('transaction-list-skeleton');

    /** Waits for the next request of the transactions, without an answer. */
    const loading = () =>
      answering(async () => {
        const request = await expectRequest(isTransactions);
        await vi.waitFor(() => {
          fixture.detectChanges();
          expect(skeleton()).not.toBeNull();
        });
        return request;
      });

    async function answer(request: TestRequest, totalCount: number) {
      request.flush(collection([], totalCount));
      await settle();
      expect(skeleton()).toBeNull();
    }

    beforeEach(() => {
      holdTransactions = true;
    });

    it('is hidden until the number of transactions is known', async () => {
      await navigate('account-1');
      const request = await loading();
      expect(paginator()).toBeNull();

      await answer(request, 42);
      expect(paginator()?.textContent).toMatch(/1 [-–] 10 of 42/);
    });

    it('shows 0 for an account without transactions', async () => {
      await navigate('account-1');
      await answer(await loading(), 0);

      expect(element.querySelector('vx-empty-state')).not.toBeNull();
      expect(paginator()?.textContent).toContain('0 of 0');
    });

    it('keeps the number while another page loads', async () => {
      await navigate('account-1');
      await answer(await loading(), 42);

      element
        .querySelector<HTMLButtonElement>('button[aria-label="Next page"]')
        ?.click();
      const next = await loading();
      expect(next.request.urlWithParams).not.toContain('skip=0');
      expect(paginator()?.textContent).toContain('of 42');

      await answer(next, 42);
      expect(paginator()?.textContent).toMatch(/11 [-–] 20 of 42/);
    });

    it.each([
      [
        'date range',
        '/finances/accounts/account-1?startDate=2026-01-01&endDate=2026-01-31',
      ],
      ['account', '/finances/accounts/account-2'],
    ])('is hidden while another %s loads', async (_, url) => {
      await navigate('account-1');
      await answer(await loading(), 42);

      await harness.navigateByUrl(url, AccountDetails);
      const request = await loading();
      expect(paginator()).toBeNull();

      await answer(request, 7);
      expect(paginator()?.textContent).toContain('of 7');
    });

    it('is shown after a successful retry', async () => {
      await navigate('account-1');
      const request = await loading();
      request.flush(null, { status: 500, statusText: 'Failed' });
      await settle();
      expect(element.querySelector('vx-api-error-box')).not.toBeNull();
      expect(paginator()).toBeNull();

      retry()?.click();
      const again = await loading();
      expect(paginator()).toBeNull();

      await answer(again, 42);
      expect(paginator()?.textContent).toContain('of 42');
    });
  });
});
