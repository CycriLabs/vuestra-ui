import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  provideHttpTesting,
  QUERY_TIMEOUT,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { OrganizationDto } from '@vuestra/persons/api';
import {
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import { addDays, format, startOfDay } from 'date-fns';
import en from '../../i18n/en.json';
import {
  ANNEX,
  BOB,
  FakeDeskBookings,
  ME,
} from '../testing/fake-desk-bookings';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { MyDeskBookings } from './my-desk-bookings';
import { PATH_PARAM_BOOKING_STATUS } from './my-desk-bookings-store';

const [OWNED] = TEST_ORGANIZATIONS;

describe('MyDeskBookings', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let confirm: ReturnType<typeof vi.fn>;
  let organizations: OrganizationDto[];
  let cutoffDays: number;
  /** Bookings others made, e.g. meetings I attend. */
  let added: Parameters<FakeDeskBookings['add']>[0][];

  const rows = () =>
    Array.from(element.querySelectorAll('tbody tr')).filter(
      row => !row.querySelector('td[colspan]')
    );
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const url = () => TestBed.inject(Router).url;

  async function open(path: string, expectedRows: number) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, MyDeskBookings);
    element = harness.routeNativeElement!;
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(expectedRows);
  }

  beforeEach(async () => {
    confirm = vi.fn(() => of(true));
    organizations = [OWNED];
    cutoffDays = 0;
    added = [];
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              filterBar: { clear: 'Clear filters' },
              'deskBookingSlot.fullDay': 'Full day',
              'deskBookingSlot.morning': 'Morning',
              'deskBookingSlot.afternoon': 'Afternoon',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([
          {
            path: `bookings/:${PATH_PARAM_BOOKING_STATUS}`,
            component: MyDeskBookings,
          },
        ]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ConfirmationService, useValue: { open: confirm } },
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
        {
          provide: DeskBookingsApiService,
          useFactory: () => {
            const fake = new FakeDeskBookings(OWNED.id);
            added.forEach(booking => fake.add(booking));
            return fake;
          },
        },
        {
          provide: DeskBookingSettingsApiService,
          useValue: {
            read: (organizationId: string) =>
              of({
                organizationId,
                windowDays: 14,
                maxUpcomingBookings: 0,
                cancellationCutoffDays: cutoffDays,
              }),
          },
        },
        {
          provide: OrganizationsApiService,
          useValue: {
            list: () =>
              of({
                data: organizations,
                meta: { count: 1, filterCount: 1, totalCount: 1 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  it('lists my upcoming bookings in date and slot order', async () => {
    await open('/bookings/upcoming', 2);

    expect(rows()[0].textContent).toContain('Afternoon');
    expect(rows()[0].textContent).toContain('A-4');
    expect(rows()[1].textContent).toContain('B-1');
    expect(text()).toContain(OWNED.name);
    expect(text()).toContain('HQ office');
  });

  it('does not cancel bookings after the cutoff of their organization', async () => {
    cutoffDays = 1;
    await open('/bookings/upcoming', 2);
    const cancel = (row: Element) =>
      Array.from(row.querySelectorAll('button')).find(
        button => button.textContent?.trim() === 'Cancel'
      )!;

    // A-4 is booked for today, B-1 for tomorrow
    await settleFixture(harness.fixture);
    expect(cancel(rows()[0]).disabled).toBe(true);
    expect(cancel(rows()[1]).disabled).toBe(false);
  });

  it('lists my completed bookings newest first and read-only', async () => {
    await open('/bookings/completed', 2);

    expect(rows()[0].textContent).toContain('A-1');
    expect(rows()[1].textContent).toContain('B-2');
    expect(element.querySelector('tbody button')).toBeNull();
    expect(text()).not.toContain('Show on plan');
  });

  it('keeps upcoming bookings of archived organizations read-only', async () => {
    organizations = [{ ...OWNED, status: 'ARCHIVED' }];
    await open('/bookings/upcoming', 2);

    expect(element.querySelector('tbody button')).toBeNull();
    expect(text()).not.toContain('Show on plan');
  });

  it('filters by the slot of the URL', async () => {
    await open('/bookings/completed?slot=FULL_DAY', 1);

    expect(rows()[0].textContent).toContain('B-2');
    expect(text()).toContain('Clear filters');
  });

  it('lists the meetings I attend with their time, read-only', async () => {
    added.push({
      floorPlanId: ANNEX,
      deskNumber: 'R-1',
      date: format(addDays(startOfDay(new Date()), 2), 'yyyy-MM-dd'),
      slot: 'MORNING',
      startTime: '09:00',
      endTime: '10:30',
      title: 'Planning',
      person: BOB,
      attendees: [ME],
    });
    await open('/bookings/upcoming', 3);

    const meeting = rows()[2];
    expect(meeting.textContent).toContain('09:00–10:30');
    expect(meeting.textContent).toContain('Planning');
    expect(
      meeting.querySelector('[data-test="attending"]')?.textContent
    ).toContain('Invited by Bob Doe');
    expect(meeting.querySelector('button')).toBeNull();
  });

  it('filters by the desk type of the URL and names the type', async () => {
    await open('/bookings/upcoming', 2);
    expect(
      rows()[0].querySelector('vx-icon')?.getAttribute('aria-label')
    ).toBeTruthy();
    harness.navigateByUrl('/bookings/upcoming?type=PARKING_SPACE');
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(0);

    expect(text()).toContain('Clear filters');
  });

  it('filters by the days of the URL', async () => {
    const day = (days: number) =>
      format(addDays(startOfDay(new Date()), days), 'yyyy-MM-dd');
    await open(`/bookings/upcoming?date=${day(5)}..${day(9)}`, 0);

    expect(text()).toContain('Clear filters');
  });

  it('pages by the URL', async () => {
    await open('/bookings/completed?pageSize=1&page=2', 1);

    expect(rows()[0].textContent).toContain('B-2');
  });

  it('searches for the desk and keeps the search in the URL', async () => {
    await open('/bookings/upcoming', 2);

    const search = element.querySelector<HTMLInputElement>(
      'input[type="search"]'
    )!;
    expect(search.getAttribute('aria-label')).toBe('Search');
    search.value = 'b-1';
    search.dispatchEvent(new Event('input'));

    // the search is debounced, which no pending task reflects
    await vi.waitFor(
      async () => {
        await settleFixture(harness.fixture);
        expect(rows()).toHaveLength(1);
      },
      { timeout: QUERY_TIMEOUT }
    );
    expect(rows()[0].textContent).toContain('B-1');
    expect(url()).toContain('search=b-1');
  });

  it('switches the tab with the filters and from the first page', async () => {
    await open('/bookings/upcoming?slot=FULL_DAY&page=2', 0);

    const completed = Array.from(
      element.querySelectorAll<HTMLAnchorElement>('nav a')
    ).find(link => link.textContent?.includes('Completed'))!;

    expect(completed.getAttribute('href')).toBe(
      '/bookings/completed?slot=FULL_DAY'
    );
  });

  it('links to the plan on the date of the booking', async () => {
    await open('/bookings/upcoming', 2);

    const link = rows()[1].querySelector('a')!;
    expect(link.getAttribute('href')).toContain('/desk-booking?');
    expect(link.getAttribute('href')).toContain('date=');
    expect(link.getAttribute('href')).toContain('slot=FULL_DAY');
  });

  it('marks the bookings of a series', async () => {
    await open('/bookings/upcoming', 2);

    expect(
      rows()[0].querySelector('[data-test="series-occurrence"]')
    ).toBeNull();
    expect(
      rows()[1].querySelector('[data-test="series-occurrence"]')
    ).not.toBeNull();
  });

  it('cancels all upcoming dates of a series on request', async () => {
    await open('/bookings/upcoming', 2);

    rows()[1].querySelector<HTMLButtonElement>('button')!.click();
    await settleFixture(harness.fixture);
    const all = Array.from(document.querySelectorAll('button')).find(
      candidate => candidate.textContent?.trim() === 'All upcoming dates'
    );
    expect(all).toBeDefined();
    expect(document.body.textContent).toContain('belongs to a series');
    all!.click();

    expect(confirm).not.toHaveBeenCalled();
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('A-4');
  });

  it('cancels a booking after confirmation', async () => {
    await open('/bookings/upcoming', 2);

    rows()[0].querySelector<HTMLButtonElement>('button')!.click();
    await settleFixture(harness.fixture);

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({ desk: 'A-4', slot: 'Afternoon' }),
      })
    );
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(1);
  });
});
