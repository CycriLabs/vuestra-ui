import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { OfficePresenceDto } from '@vuestra/persons/api';
import {
  ColleaguesApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { OfficePresence } from './office-presence';

const [OWNED] = TEST_ORGANIZATIONS;

function presence(namesVisible: boolean): OfficePresenceDto {
  const anna = {
    bookingId: 'b-1',
    deskId: 'd-1',
    deskNumber: 'A-1',
    deskType: 'DESK' as const,
    floorId: 'f-1',
    slot: 'FULL_DAY' as const,
    person: { id: 'p-anna', firstName: 'Anna', lastName: 'Schmidt' },
    favourite: true,
    mine: false,
  };
  const me = {
    ...anna,
    bookingId: 'b-2',
    deskNumber: 'P-2',
    deskType: 'PARKING_SPACE' as const,
    slot: 'MORNING' as const,
    person: { id: 'p-me', firstName: 'Me' },
    favourite: false,
    mine: true,
  };
  return {
    date: '2026-11-09',
    namesVisible,
    floorPlans: [
      {
        floorPlanId: 'fp-1',
        name: 'HQ office',
        activeDesks: 10,
        closed: false,
        bookedMorning: 2,
        bookedAfternoon: 1,
        bookings: namesVisible ? [anna, me] : [me],
      },
      {
        floorPlanId: 'fp-2',
        name: 'Lab',
        activeDesks: 4,
        closed: true,
        bookedMorning: 0,
        bookedAfternoon: 0,
        bookings: [],
      },
    ],
  };
}

describe('OfficePresence', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let namesVisible: boolean;
  let officePresence: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function open(path: string) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, OfficePresence);
    element = harness.routeNativeElement!;
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(async () => {
      await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
      harness.detectChanges();
      expect(element.querySelectorAll('[data-test="floor-plan"]')).toHaveLength(
        2
      );
    });
  }

  beforeEach(async () => {
    namesVisible = true;
    officePresence = vi.fn(() => of(presence(namesVisible)));
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              'deskBookingSlot.fullDay': 'Full day',
              'deskBookingSlot.morning': 'Morning',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([{ path: 'office', component: OfficePresence }]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ColleaguesApiService, useValue: { officePresence } },
        {
          provide: OrganizationsApiService,
          useValue: {
            list: () =>
              of({
                data: TEST_ORGANIZATIONS,
                meta: { count: 3, filterCount: 3, totalCount: 3 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  it('shows the booked desks and who is there, favourites marked', async () => {
    await open(`/office?organization=${OWNED.id}&date=2026-11-09`);

    expect(officePresence).toHaveBeenCalledWith(OWNED.id, '2026-11-09');
    expect(text()).toContain('Morning 2 · afternoon 1 of 10 desks');
    expect(text()).toContain('Closed');
    const rows = element.querySelectorAll('[data-test="presence"]');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Anna Schmidt');
    expect(rows[0].querySelector('[data-test="favourite"]')).not.toBeNull();
    expect(rows[1].textContent).toContain('You');
    // a parking space is named by its icon
    expect(rows[0].querySelector('[data-test="desk-type"]')).toBeNull();
    expect(
      rows[1].querySelector('[data-test="desk-type"]')?.textContent
    ).toContain('local_parking');
  });

  it('only shows counts and own bookings when names are hidden', async () => {
    namesVisible = false;
    await open(`/office?organization=${OWNED.id}&date=2026-11-09`);

    expect(element.querySelector('[data-test="names-hidden"]')).not.toBeNull();
    expect(text()).not.toContain('Anna');
    expect(element.querySelectorAll('[data-test="presence"]')).toHaveLength(1);
  });

  it('steps to the next day in the URL', async () => {
    await open(`/office?organization=${OWNED.id}&date=2026-11-09`);

    element
      .querySelector<HTMLButtonElement>('button[aria-label="Next day"]')!
      .click();

    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toContain('date=2026-11-10')
    );
    await vi.waitFor(() =>
      expect(officePresence).toHaveBeenCalledWith(OWNED.id, '2026-11-10')
    );
  });
});
