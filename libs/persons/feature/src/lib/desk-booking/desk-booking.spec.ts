import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import {
  ColleaguesApiService,
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  DeskPropertiesRepository,
  EmployeesApiService,
  FloorPlansApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { BehaviorSubject, map, of } from 'rxjs';
import {
  DeskSuggestionDto,
  FavouriteColleagueDto,
  FloorPlanAvailabilityDto,
} from '@vuestra/persons/api';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import en from '../../i18n/en.json';
import { FakeDeskBookings, ME } from '../testing/fake-desk-bookings';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { testFloorPlanList, testFloorPlans } from '../testing/test-floor-plans';
import { today } from './desk-booking-model';
import { DeskBooking } from './desk-booking';
import { RoomBookingDialog } from './room-booking-dialog';

const ACTIVE = TEST_ORGANIZATIONS.filter(o => o.status === 'ACTIVE');
const ANNEX = '0c4e2a7b-8d55-4c3e-b1f9-6a2d9e8f7c31';
const BOB: FavouriteColleagueDto = {
  personId: 'bob',
  firstName: 'Bob',
  lastName: 'Doe',
  organizations: [],
};

function suggestion(
  floorPlanId: string,
  floorPlanName: string,
  floorId: string,
  number: string
): DeskSuggestionDto {
  return {
    desk: {
      floorPlanId,
      floorPlanName,
      building: '',
      type: 'DESK',
      floorId,
      deskId: `${floorPlanId}-${number}`,
      markerId: `${floorId}-marker-${number}`,
      number,
    },
    colleague: { id: 'bob', firstName: 'Bob', lastName: 'Doe' },
    colleagueDeskNumber: 'A-2',
    distance: 120,
  };
}
const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};

describe('DeskBooking', () => {
  let fixture: ComponentFixture<DeskBooking>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let queryParams: BehaviorSubject<Record<string, string>>;
  /** Background image of the first floor of each plan. */
  let floorImage: string | undefined;
  let downloadImage: ReturnType<typeof vi.fn>;
  /** Policies reported with the availability. */
  let policies: Partial<FloorPlanAvailabilityDto>;
  let confirm: ReturnType<typeof vi.fn>;
  /** Restrictions and properties of desks, by number. */
  let deskExtras: FakeDeskBookings['deskExtras'];
  /** Bookings others made, e.g. of meeting rooms. */
  let added: Parameters<FakeDeskBookings['add']>[0][];
  let definitions: PropertyDefinition[];
  let recurringBookingsEnabled: boolean;
  let favourites: FavouriteColleagueDto[];
  let suggestions: DeskSuggestionDto[];
  let suggest: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const marker = (label: string) =>
    Array.from(element.querySelectorAll<HTMLElement>('.fp-marker')).find(
      m => m.querySelector('.mlabel')?.textContent?.trim() === label
    );
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    await fixture.whenStable();
  }

  /** Renders the page once the marker labelled `ready` is shown. */
  async function render(params: Record<string, string> = {}, ready = 'A-1') {
    queryParams = new BehaviorSubject(params);
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        queryParamMap: queryParams.pipe(map(convertToParamMap)),
        snapshot: {},
      },
    });
    vi.spyOn(TestBed.inject(DeskPropertiesRepository), 'list').mockReturnValue(
      of(definitions)
    );
    fixture = TestBed.createComponent(DeskBooking);
    portal = renderFeatureShellSlot('actions');
    element = fixture.nativeElement;
    fixture.detectChanges();
    // organizations, floor plans, the plan and its availability load in
    // turn; the first render of the file takes longer on slow CI runners
    await vi.waitFor(
      async () => {
        await settle();
        expect(marker(ready)?.getAttribute('aria-label')).toBeTruthy();
      },
      { timeout: 5000 }
    );
  }

  async function select(label: string) {
    marker(label)!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter' })
    );
    await fixture.whenStable();
  }

  beforeEach(async () => {
    floorImage = undefined;
    policies = {};
    deskExtras = {};
    added = [];
    definitions = [];
    recurringBookingsEnabled = true;
    favourites = [];
    suggestions = [];
    suggest = vi.fn(() => of(suggestions));
    confirm = vi.fn(() => of(false));
    downloadImage = vi.fn(() => of(new Blob(['png'])));
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        DeskBooking,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              ...PROPERTIES_TEST_TRANSLATIONS,
              'deskBookingSlot.fullDay': 'Full day',
              'deskBookingSlot.morning': 'Morning',
              'deskBookingSlot.afternoon': 'Afternoon',
              'deskType.desk': 'Desk',
              'deskType.parkingSpace': 'Parking space',
              'deskType.meetingRoom': 'Meeting room',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: {} },
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ConfirmationService, useValue: { open: confirm } },
        {
          provide: EmployeesApiService,
          useValue: {
            list: () =>
              of({
                data: [
                  { personId: 'me', firstName: 'Alice', lastName: 'Doe' },
                  { personId: 'bob', firstName: 'Bob', lastName: 'Doe' },
                ],
                meta: { count: 2, filterCount: 2, totalCount: 2 },
              }),
          },
        },
        { provide: ToastService, useValue: toast },
        {
          provide: ColleaguesApiService,
          useValue: { list: () => of(favourites), suggestions: suggest },
        },
        {
          provide: DeskBookingSettingsApiService,
          useValue: {
            read: (organizationId: string) =>
              of({
                organizationId,
                windowDays: 14,
                maxUpcomingBookings: 0,
                cancellationCutoffDays: 0,
                recurringBookingsEnabled,
                seriesHorizonDays: 90,
              }),
          },
        },
        {
          provide: DeskBookingsApiService,
          useFactory: () => {
            const fake = Object.assign(new FakeDeskBookings(ACTIVE[0].id), {
              policies,
              deskExtras,
            });
            added.forEach(booking => fake.add(booking));
            return fake;
          },
        },
        {
          provide: FloorPlansApiService,
          useValue: {
            list: (organizationId: string) => {
              const data = testFloorPlanList(organizationId);
              return of({
                data,
                meta: { count: 2, filterCount: 2, totalCount: 2 },
              });
            },
            read: (organizationId: string, floorPlanId: string) => {
              const floorPlan = testFloorPlans(organizationId).find(
                plan => plan.id === floorPlanId
              )!;
              const [first, ...floors] = floorPlan.layout!.floors;
              return of({
                ...floorPlan,
                layout: {
                  ...floorPlan.layout!,
                  floors: [{ ...first, image: floorImage }, ...floors],
                },
              });
            },
            downloadImage,
          },
        },
        {
          provide: OrganizationsApiService,
          useValue: {
            list: () =>
              of({
                data: ACTIVE,
                meta: { count: 2, filterCount: 2, totalCount: 2 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the desks of the first floor plan in their state', async () => {
    await render();

    expect(text()).toContain('Partly booked');
    expect(marker('A-1')!.getAttribute('aria-label')).toBe('A-1 — Free');
    expect(marker('A-3')!.getAttribute('aria-label')).toBe('A-3 — Booked');
    expect(marker('A-4')!.getAttribute('aria-label')).toBe(
      'A-4 — Booked by me'
    );
    expect(marker('B-4')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('shows desks reserved for other teams as not bookable', async () => {
    deskExtras['A-1'] = { restricted: true };
    await render();

    expect(marker('A-1')!.getAttribute('aria-label')).toBe(
      'A-1 — Not bookable for you'
    );
    expect(
      element.querySelector('[aria-label="Legend"]')?.textContent
    ).toContain('Not bookable for you');
    await select('A-1');

    expect(text()).toContain('reserved for teams you are not a member of');
    expect(button('Book Full day')).toBeUndefined();
  });

  describe('favourite colleagues', () => {
    const suggested = () =>
      Array.from(
        element.querySelectorAll<HTMLButtonElement>('[data-test="suggestion"]')
      );

    it('highlights the desks they booked', async () => {
      favourites = [BOB];
      await render();

      expect(marker('A-2')!.getAttribute('aria-label')).toBe(
        'A-2 — Booked by a colleague'
      );
      // the afternoon is still free
      expect(marker('A-2')!.querySelector('.mbadge')).not.toBeNull();
      expect(
        element.querySelector('[aria-label="Legend"]')?.textContent
      ).toContain('Booked by a colleague');
      expect(element.querySelector('desk-booking-list')!.textContent).toContain(
        '9 of 12 available'
      );
      await select('A-2');

      const details = element.querySelector('desk-booking-details')!;
      expect(details.textContent).toContain('Bob Doe');
      expect(details.querySelector('[data-test="favourite"]')).not.toBeNull();
    });

    it('shows no colleague state without favourites', async () => {
      await render();

      expect(
        element.querySelector('[aria-label="Legend"]')?.textContent
      ).not.toContain('Booked by a colleague');
      expect(suggest).not.toHaveBeenCalled();
      expect(suggested()).toHaveLength(0);
    });

    it('suggests desks near them and shows a suggestion on its plan', async () => {
      favourites = [BOB];
      suggestions = [
        suggestion(
          testFloorPlanList(ACTIVE[0].id)[0].id,
          'HQ office',
          'floor-2',
          'A-1'
        ),
        suggestion(ANNEX, 'Annex', 'annex-1', 'D-1'),
      ];
      await render({ slot: 'AFTERNOON' });

      expect(suggest).toHaveBeenCalledWith(ACTIVE[0].id, today(), 'AFTERNOON');
      expect(suggested()).toHaveLength(2);
      expect(suggested()[0].textContent).toContain('Next to Bob Doe (A-2)');

      suggested()[0].click();
      await fixture.whenStable();
      expect(text()).toContain('Desk A-1');

      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
      suggested()[1].click();
      expect(navigate).toHaveBeenCalledWith(
        [],
        expect.objectContaining({
          queryParams: { floorPlan: ANNEX, desk: 'annex-1-marker-D-1' },
        })
      );
      queryParams.next({
        slot: 'AFTERNOON',
        floorPlan: ANNEX,
        desk: 'annex-1-marker-D-1',
      });
      await vi.waitFor(async () => {
        await settle();
        expect(text()).toContain('Desk D-1');
      });
    });

    it('suggests nothing when booking for an employee', async () => {
      favourites = [BOB];
      suggestions = [suggestion(ANNEX, 'Annex', 'annex-1', 'D-1')];
      await render({ person: 'bob' });

      expect(suggested()).toHaveLength(0);
    });
  });

  it('shows the properties of desks and filters by them', async () => {
    definitions = [MONITOR];
    deskExtras['A-1'] = { properties: { monitor: true } };
    await render();
    await select('A-1');

    const details = element.querySelector('desk-booking-details');
    expect(details?.textContent).toContain('Monitor');
    expect(details?.textContent).toContain('Yes');
    button('Filter')?.click();
    await fixture.whenStable();
    expect(document.querySelector('property-filter')?.textContent).toContain(
      'Only with Monitor'
    );
    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement)?.click();

    queryParams.next({ 'prop.monitor': 'true' });
    await settle();

    expect(button('Filter (1)')).toBeDefined();
    expect(marker('A-1')!.getAttribute('aria-label')).toBe('A-1 — Free');
    expect(marker('A-2')!.getAttribute('aria-disabled')).toBe('true');
    const list = element.querySelector('desk-booking-list')?.textContent;
    expect(list).toContain('A-1');
    expect(list).not.toContain('A-2');
  });

  it('caches the active organizations as the overview does', async () => {
    await render();

    // The organizations overview reads the same cache entry.
    expect(
      TestBed.inject(QueryClient).getQueryData(
        ORGANIZATIONS_KEYS.list('ACTIVE')
      )
    ).toEqual(ACTIVE);
  });

  it('shows stored background images', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:floor-image');
    URL.revokeObjectURL = vi.fn();
    floorImage = 'attachment:image-1';

    await render();

    expect(downloadImage).toHaveBeenCalledWith(
      ACTIVE[0].id,
      testFloorPlans(ACTIVE[0].id)[0].id,
      'image-1'
    );
    await vi.waitFor(() =>
      expect(element.querySelector('image')?.getAttribute('href')).toBe(
        'blob:floor-image'
      )
    );
  });

  // A-2 is booked for the morning only
  it.each(['FULL_DAY', 'AFTERNOON'])(
    'shows desks booked for another half day as partly booked (%s)',
    async slot => {
      await render({ slot });

      expect(marker('A-2')!.getAttribute('aria-label')).toBe(
        'A-2 — Partly booked'
      );
      expect(marker('A-2')!.querySelector('.mbadge')).not.toBeNull();
    }
  );

  it('shows desks booked for the selected half day as booked', async () => {
    await render({ slot: 'MORNING' });

    expect(marker('A-2')!.getAttribute('aria-label')).toBe('A-2 — Booked');
  });

  it('shows who booked a desk and offers the free slots', async () => {
    await render();

    await select('A-2');

    expect(text()).toContain('Desk A-2');
    expect(text()).toContain('Bob Doe');
    expect(button('Book Afternoon')).toBeDefined();
    expect(button('Book Full day')).toBeUndefined();
  });

  it('offers to book a desk as a series if the organization allows it', async () => {
    await render();
    await select('A-2');
    expect(button('Repeat…')).toBeDefined();
  });

  it('does not offer series if the organization does not allow them', async () => {
    recurringBookingsEnabled = false;
    await render();
    await select('A-2');
    expect(button('Repeat…')).toBeUndefined();
  });

  describe('desk list', () => {
    const list = () => element.querySelector<HTMLElement>('desk-booking-list')!;
    const entry = (number: string) =>
      Array.from(list().querySelectorAll('button')).find(
        candidate =>
          candidate.querySelector('.font-medium')?.textContent?.trim() ===
          number
      );
    const listed = () =>
      Array.from(list().querySelectorAll('li .font-medium')).map(number =>
        number.textContent?.trim()
      );

    it('lists the desks per floor with their state and bookings', async () => {
      await render();

      expect(list().textContent).toContain('9 of 12 available');
      expect(
        Array.from(list().querySelectorAll('section')).map(section =>
          section.getAttribute('aria-label')
        )
      ).toEqual(['2nd floor', '3rd floor']);
      expect(entry('A-1')!.textContent).toContain('Window seat');
      expect(entry('A-2')!.textContent).toContain('Partly booked');
      expect(entry('A-2')!.textContent).toContain('Morning · Bob Doe');
      expect(entry('A-4')!.textContent).toContain('Afternoon · You');
      expect(entry('B-4')!.disabled).toBe(true);
    });

    it('selects a desk on the plan and the other way round', async () => {
      await render();

      entry('A-2')!.click();
      await fixture.whenStable();

      expect(text()).toContain('Desk A-2');
      expect(marker('A-2')!.classList).toContain('selected');
      expect(entry('A-2')!.getAttribute('aria-pressed')).toBe('true');

      await select('A-1');

      expect(entry('A-1')!.getAttribute('aria-pressed')).toBe('true');
      expect(entry('A-2')!.getAttribute('aria-pressed')).toBe('false');
    });

    it('switches to the floor of a desk selected in the list', async () => {
      await render();

      entry('C-1')!.click();
      await fixture.whenStable();

      expect(text()).toContain('Desk C-1');
      expect(button('3rd floor')!.getAttribute('aria-pressed')).toBe('true');
      expect(marker('C-1')!.classList).toContain('selected');
    });

    it('selects the desk of the URL, e.g. from the free desk search', async () => {
      await render({ desk: 'floor-2-marker-A-2' });

      expect(text()).toContain('Desk A-2');
      expect(marker('A-2')!.classList).toContain('selected');
    });

    it('opens the free desk search on the same date and slot', async () => {
      await render({ slot: 'MORNING' });

      const link = Array.from(
        portal.querySelectorAll<HTMLAnchorElement>('a')
      ).find(candidate => candidate.textContent?.includes('Find a desk'));
      const href = decodeURIComponent(link?.getAttribute('href') ?? '');
      expect(href).toContain(`date=${today()}`);
      expect(href).toContain('slot=MORNING');
    });

    it('shows only the available desks on request', async () => {
      await render();

      list().querySelector<HTMLElement>('[role="switch"]')!.click();
      await fixture.whenStable();

      expect(listed()).not.toContain('A-3');
      expect(listed()).not.toContain('A-4');
      expect(listed()).not.toContain('B-4');
      expect(listed()).toContain('A-2');
      expect(listed()).toHaveLength(9);
    });
  });

  it('books a free desk and refreshes the plan', async () => {
    await render({ slot: 'MORNING' });
    await select('A-1');

    button('Book Morning')!.click();
    await settle();

    expect(toast.success).toHaveBeenCalled();
    expect(marker('A-1')!.getAttribute('aria-label')).toBe(
      'A-1 — Booked by me'
    );
  });

  describe('parking spaces', () => {
    const types = () =>
      Array.from(
        element.querySelectorAll<HTMLElement>(
          '#desk-booking-type [role="radio"]'
        )
      );
    const offer = () =>
      element.querySelector<HTMLElement>('[data-test="parking-offer"]');

    it('switches to the parking spaces of the floor plans that have them', async () => {
      await render();

      expect(types().map(type => type.textContent?.trim())).toEqual([
        'chair Desk',
        'local_parking Parking space',
        'meeting_room Meeting room',
      ]);
      // parking spaces are no desks of the plan
      expect(marker('P-1')).toBeUndefined();

      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
      types()[1].click();
      expect(navigate).toHaveBeenCalledWith(
        [],
        expect.objectContaining({
          queryParams: { type: 'PARKING_SPACE', floorPlan: null, desk: null },
        })
      );
    });

    it('books parking spaces with their own wording', async () => {
      await render({ type: 'PARKING_SPACE', slot: 'MORNING' }, 'P-1');
      const bookings = TestBed.inject(
        DeskBookingsApiService
      ) as unknown as FakeDeskBookings;

      expect(bookings.availabilityType).toBe('PARKING_SPACE');
      // only the annex has parking spaces; its desks only decorate the plan
      expect(marker('D-1')!.getAttribute('aria-disabled')).toBe('true');
      expect(element.querySelector('desk-booking-list')!.textContent).toContain(
        'Parking spaces'
      );
      await select('P-1');
      expect(text()).toContain('Parking space P-1');

      button('Book Morning')!.click();
      await settle();

      expect(toast.success).toHaveBeenCalledWith({
        message: 'persons.deskBooking.types.PARKING_SPACE.notifications.booked',
      });
      expect(marker('P-1')!.getAttribute('aria-label')).toBe(
        'P-1 — Booked by me'
      );
      // no parking space is offered for a parking space
      expect(offer()).toBeNull();
    });

    it('offers a free parking space after booking a desk', async () => {
      await render({ slot: 'MORNING' });
      await select('A-1');

      button('Book Morning')!.click();
      await settle();

      expect(offer()!.textContent).toContain(
        'Parking space P-1 in Annex is free at the same time.'
      );
      offer()!
        .querySelector<HTMLButtonElement>('[data-test="book-parking-offer"]')!
        .click();
      await settle();

      expect(toast.success).toHaveBeenLastCalledWith({
        message: 'persons.deskBooking.types.PARKING_SPACE.notifications.booked',
      });
      expect(offer()).toBeNull();
    });

    it('opens the parking spaces at the time of the desk on request', async () => {
      await render({ slot: 'MORNING' });
      await select('A-1');
      button('Book Morning')!.click();
      await settle();

      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
      offer()!
        .querySelector<HTMLButtonElement>('[data-test="choose-parking-space"]')!
        .click();

      expect(navigate).toHaveBeenCalledWith(
        [],
        expect.objectContaining({
          queryParams: {
            type: 'PARKING_SPACE',
            floorPlan: null,
            desk: null,
            date: today(),
            slot: 'MORNING',
          },
        })
      );
    });

    it('can dismiss the offer', async () => {
      await render({ slot: 'MORNING' });
      await select('A-1');
      button('Book Morning')!.click();
      await settle();

      offer()!
        .querySelector<HTMLButtonElement>(
          '[data-test="dismiss-parking-offer"]'
        )!
        .click();
      await fixture.whenStable();

      expect(offer()).toBeNull();
    });
  });

  describe('meeting rooms', () => {
    const rows = () =>
      Array.from(
        element.querySelectorAll<HTMLElement>('[data-test="timeline-row"]')
      );
    let open: ReturnType<typeof vi.spyOn>;

    async function renderRooms() {
      await render({ type: 'MEETING_ROOM' }, 'R-1');
      await vi.waitFor(() => expect(rows()).toHaveLength(1));
      open = vi
        .spyOn(TestBed.inject(Dialog), 'open')
        .mockReturnValue({ closed: of(undefined) } as never);
    }

    it('shows the rooms of the plan on a timeline of the opening hours', async () => {
      await renderRooms();

      expect(rows()[0].textContent).toContain('R-1');
      expect(rows()[0].textContent).toContain('6 seats');
      // rooms are booked for a time range, not a slot
      expect(element.querySelector('#desk-booking-slot')).toBeNull();
      expect(element.querySelector('desk-booking-list')).toBeNull();
      // the plan stays to locate the room
      expect(marker('R-1')).toBeTruthy();
      expect(
        rows()[0].querySelectorAll('[data-test="free-time"]')
      ).toHaveLength(10);
    });

    it('opens the booking dialog from a free hour', async () => {
      await renderRooms();

      rows()[0]
        .querySelector<HTMLButtonElement>('[data-test="free-time"]')!
        .click();

      expect(open).toHaveBeenCalledWith(
        RoomBookingDialog,
        expect.objectContaining({
          data: expect.objectContaining({
            date: today(),
            opensAt: '08:00',
            closesAt: '18:00',
            range: { startTime: '08:00', endTime: '09:00' },
            booking: null,
          }),
        })
      );
    });

    it('shows booked ranges and opens own bookings to change them', async () => {
      added.push({
        floorPlanId: ANNEX,
        deskNumber: 'R-1',
        date: today(),
        slot: 'MORNING',
        startTime: '10:00',
        endTime: '11:00',
        title: 'Weekly sync',
        person: ME,
        attendees: [],
      });
      await renderRooms();

      const booking = rows()[0].querySelector<HTMLButtonElement>(
        '[data-test="room-booking"]'
      )!;
      expect(booking.getAttribute('aria-label')).toBe(
        '10:00–11:00 · Weekly sync'
      );
      // the booked hour is not offered
      expect(
        rows()[0].querySelectorAll('[data-test="free-time"]')
      ).toHaveLength(9);

      booking.click();

      expect(open).toHaveBeenCalledWith(
        RoomBookingDialog,
        expect.objectContaining({
          data: expect.objectContaining({
            booking: expect.objectContaining({
              title: 'Weekly sync',
              startTime: '10:00',
              endTime: '11:00',
            }),
          }),
        })
      );
    });
  });

  it('reports rejected bookings', async () => {
    await render({ slot: 'AFTERNOON' });
    // A-4 is booked by me in the afternoon, so another desk overlaps
    await select('A-1');

    button('Book Afternoon')!.click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'You have already booked another desk for this time.',
      })
    );
  });

  it('cancels my booking', async () => {
    await render();
    await select('A-4');

    button('Cancel')!.click();
    await settle();

    expect(marker('A-4')!.getAttribute('aria-label')).toBe('A-4 — Free');
  });

  describe('booking policies', () => {
    function withPolicies(changes: Partial<FloorPlanAvailabilityDto>) {
      policies = changes;
    }

    it('explains closed days and does not offer to book', async () => {
      withPolicies({
        closures: [
          {
            id: 'c1',
            floorPlanId: 'fp',
            from: today(),
            until: today(),
            reason: 'Office move',
          },
        ],
      });
      await render();
      await select('A-1');

      expect(text()).toContain(
        'The floor plan is closed on this day: Office move'
      );
      expect(button('Book Full day')!.disabled).toBe(true);
    });

    it('explains a reached limit with a link to my bookings', async () => {
      withPolicies({ maxUpcomingBookings: 3, upcomingBookings: 3 });
      await render();

      expect(text()).toContain(
        'You have 3 of 3 upcoming bookings. Cancel one to book another desk.'
      );
      expect(
        element.querySelector('vx-notification-box a')?.textContent?.trim()
      ).toBe('My bookings');
    });

    it('shows the upcoming bookings below the limit', async () => {
      withPolicies({ maxUpcomingBookings: 5, upcomingBookings: 2 });
      await render();
      await select('A-1');

      expect(text()).toContain('2 of 5 upcoming bookings');
      expect(element.querySelector('vx-notification-box')).toBeNull();
      expect(button('Book Full day')!.disabled).toBe(false);
    });

    it('does not cancel my booking after the cutoff', async () => {
      withPolicies({ cancellationCutoffDays: 1 });
      await render();
      await select('A-4');

      expect(button('Cancel')!.disabled).toBe(true);
    });
  });

  describe('booking for employees', () => {
    it('books for the employee of the URL and shows their bookings as theirs', async () => {
      await render({ person: 'bob', slot: 'AFTERNOON' });
      const book = vi.spyOn(TestBed.inject(DeskBookingsApiService), 'book');

      expect(text()).toContain('Desks are booked for Bob Doe.');
      expect(
        (TestBed.inject(DeskBookingsApiService) as unknown as FakeDeskBookings)
          .availabilityFor
      ).toBe('bob');
      await select('A-1');
      button('Book Afternoon')!.click();
      await settle();

      expect(book).toHaveBeenCalledWith(
        ACTIVE[0].id,
        expect.objectContaining({
          data: expect.objectContaining({
            deskId: expect.any(String),
            personId: 'bob',
          }),
        })
      );
      expect(marker('A-1')!.getAttribute('aria-label')).toBe(
        'A-1 — Booked for Bob Doe'
      );
    });

    it('does not apply my limit of upcoming bookings', async () => {
      policies = { maxUpcomingBookings: 1, upcomingBookings: 1 };
      await render({ person: 'bob', slot: 'AFTERNOON' });
      await select('A-1');

      expect(element.querySelector('vx-notification-box')).toBeNull();
      expect(button('Book Afternoon')!.disabled).toBe(false);
    });

    it('cancels bookings of others once confirmed, naming the person', async () => {
      confirm.mockReturnValue(of(true));
      await render({ slot: 'MORNING' });
      await select('A-2');

      button('Cancel')!.click();
      await settle();

      expect(confirm).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({ person: 'Bob Doe', desk: 'A-2' }),
        })
      );
      expect(marker('A-2')!.getAttribute('aria-label')).toBe('A-2 — Free');
    });

    it('is not offered to employees', async () => {
      await render({ organization: ACTIVE[1].id });
      await select('A-2');

      expect(element.querySelector('#desk-booking-person')).toBeNull();
      expect(button('Cancel')).toBeUndefined();
    });
  });
});
