import { HttpRequest } from '@angular/common/http';
import { TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PermissionsService } from '@vuestra/access/data-access';
import { provideFeatureShellSlotsTesting } from '@vuestra/components/feature-shell-container/testing';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { expectRequest, provideHttpTesting } from '@vuestra/core/http/testing';
import {
  provideI18nFeatureScope,
  TranslocoTestingModule,
} from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import en from '../../../i18n/en.json';
import { AccountsStore } from '../../accounts.store';
import { TransactionsOverview } from './transactions-overview';

const API = 'https://api.cycrilabs.com/api/business/query/accounting';
const collection = (totalCount: number) => ({
  data: [],
  meta: { count: 0, filterCount: totalCount, totalCount },
});

describe('TransactionsOverview', () => {
  let harness: RouterTestingHarness;
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;

  const request = (path: string): Promise<TestRequest> =>
    expectRequest((r: HttpRequest<unknown>) => r.url === `${API}/${path}`);
  const fail = (open: TestRequest) =>
    open.flush(null, { status: 500, statusText: 'Failed' });

  /** The cards in their order, `null` for a skeleton. */
  const stats = () =>
    Array.from(element.querySelector('vx-stats')?.children ?? []).map(card =>
      card.matches('vx-skeleton')
        ? null
        : card.querySelector('.stat-value')?.textContent?.trim()
    );
  const expectStats = (expected: (string | null)[]) =>
    vi.waitFor(() => {
      fixture.detectChanges();
      expect(stats()).toEqual(expected);
    });
  const paginator = () => element.querySelector('vx-paginator');

  async function open(url = '/transactions') {
    await harness.navigateByUrl(url, TransactionsOverview);
    element = harness.routeNativeElement as HTMLElement;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              paginator: {
                nextPage: 'Next page',
                range: '{{start}} - {{end}} of {{total}}',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([
          {
            path: 'transactions',
            component: TransactionsOverview,
            providers: [
              provideI18nFeatureScope('finances', () => Promise.resolve(en)),
            ],
          },
        ]),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        AccountsStore,
        { provide: PermissionsService, useValue: { has: () => true } },
      ],
    });
    harness = await RouterTestingHarness.create();
    fixture = harness.fixture;
  });

  it('shows skeletons until the numbers are known', async () => {
    await open();
    await expectStats([null, null, null]);
    expect(paginator()).toBeNull();

    (await request('transactions')).flush(collection(42));
    await expectStats(['42', null, null]);
    expect(paginator()?.textContent).toContain('of 42');

    (await request('transactions/totals')).flush({
      currency: 'EUR',
      debit: 10,
      credit: 20,
    });
    await expectStats(['42', '€10.00', '€20.00']);
  });

  it('shows 0 if there are no transactions', async () => {
    await open();
    (await request('transactions')).flush(collection(0));

    await expectStats(['0', null, null]);
  });

  it('shows dashes after failed requests', async () => {
    await open();
    fail(await request('transactions'));
    fail(await request('transactions/totals'));

    await expectStats(['–', '–', '–']);
    expect(element.querySelector('vx-notification-box')).not.toBeNull();
  });

  it('shows skeletons again for other filters', async () => {
    await open();
    (await request('transactions')).flush(collection(42));
    (await request('transactions/totals')).flush({
      currency: 'EUR',
      debit: 10,
      credit: 20,
    });
    await expectStats(['42', '€10.00', '€20.00']);

    await open('/transactions?description=rent');
    await expectStats([null, null, null]);
    expect(paginator()).toBeNull();

    fail(await request('transactions'));
    await expectStats(['–', null, null]);
  });

  it('keeps the number while another page loads', async () => {
    await open();
    (await request('transactions')).flush(collection(42));
    await expectStats(['42', null, null]);

    element
      .querySelector<HTMLButtonElement>('button[aria-label="Next page"]')
      ?.click();
    const next = await request('transactions');
    fixture.detectChanges();

    expect(next.request.urlWithParams).not.toContain('skip=0');
    expect(element.querySelector('transaction-list-skeleton')).not.toBeNull();
    expect(stats()).toEqual(['42', null, null]);
    expect(paginator()?.textContent).toContain('of 42');
  });
});
