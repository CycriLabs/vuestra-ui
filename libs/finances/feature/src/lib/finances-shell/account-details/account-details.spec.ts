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
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { AccountDto } from '@vuestra/finances/api';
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

const collection = (data: unknown[]) => ({
  data,
  meta: {
    count: data.length,
    filterCount: data.length,
    totalCount: data.length,
  },
});

/** Statuses of failing requests by the end of their path. */
type Failures = Record<string, number>;

describe('AccountDetails', () => {
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;
  let slots: { title: HTMLElement; actions: HTMLElement };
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
          request.flush(
            collection(path.endsWith('/accounts') ? [ACCOUNT] : [])
          );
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
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([
          { path: 'finances/accounts/:accountId', component: AccountDetails },
        ]),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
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
