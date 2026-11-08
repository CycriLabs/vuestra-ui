import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FreeDeskDto, FreeDesksRequestDto } from '@vuestra/persons/api';
import {
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  DeskPropertiesRepository,
  EmployeesApiService,
  FloorPlansApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import { BehaviorSubject, map, of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { today } from '../desk-booking/desk-booking-model';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { testFloorPlanList } from '../testing/test-floor-plans';
import { FindDesk } from './find-desk';

const [OWNED, EMPLOYED] = TEST_ORGANIZATIONS;
type Mock = ReturnType<typeof vi.fn>;

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};

const FREE: FreeDeskDto[] = [
  {
    floorPlanId: 'hq',
    floorPlanName: 'HQ office',
    building: 'Main building',
    floorId: 'f1',
    floorName: 'Ground floor',
    deskId: 'hq-a1',
    markerId: 'marker-a1',
    type: 'DESK',
    number: 'A-1',
    description: 'Window seat',
    properties: { monitor: true },
  },
  {
    floorPlanId: 'annex',
    floorPlanName: 'Annex',
    building: 'Annex',
    floorId: 'g1',
    floorName: 'First floor',
    deskId: 'annex-c1',
    markerId: 'marker-c1',
    type: 'DESK',
    number: 'C-1',
    properties: {},
  },
];

describe('FindDesk', () => {
  let fixture: ComponentFixture<FindDesk>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let queryParams: BehaviorSubject<Record<string, string>>;
  let freeDesks: Mock;

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');

  async function render(
    organizationId: string,
    params: Record<string, string> = {}
  ) {
    queryParams = new BehaviorSubject(params);
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        paramMap: of(
          convertToParamMap({ [PATH_PARAM_ORGANIZATION_ID]: organizationId })
        ),
        queryParamMap: queryParams.pipe(map(convertToParamMap)),
        snapshot: {},
      },
    });
    vi.spyOn(TestBed.inject(DeskPropertiesRepository), 'list').mockReturnValue(
      of([MONITOR])
    );
    fixture = TestBed.createComponent(FindDesk);
    portal = renderFeatureShellSlot('actions');
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
    // the search starts once the organization is read
    await vi.waitFor(async () => {
      await settle();
      expect(freeDesks).toHaveBeenCalled();
    });
    await settle();
  }

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    // query results reach the component on the next macrotask
    await new Promise(resolve => setTimeout(resolve));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    freeDesks = vi.fn(() => of(FREE));
    await TestBed.configureTestingModule({
      imports: [
        FindDesk,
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
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ActivatedRoute, useValue: {} },
        {
          provide: OrganizationsApiService,
          useValue: {
            read: (id: string) =>
              of(
                TEST_ORGANIZATIONS.find(organization => organization.id === id)
              ),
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
                cancellationCutoffDays: 0,
              }),
          },
        },
        {
          provide: EmployeesApiService,
          useValue: {
            list: () =>
              of({
                data: [{ personId: 'bob', firstName: 'Bob', lastName: 'Doe' }],
                meta: { count: 1, filterCount: 1, totalCount: 1 },
              }),
          },
        },
        { provide: DeskBookingsApiService, useValue: { freeDesks } },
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
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('lists the free desks per floor plan and floor with their properties', async () => {
    await render(EMPLOYED.id);

    expect(freeDesks).toHaveBeenCalledWith(EMPLOYED.id, {
      date: today(),
      slot: 'FULL_DAY',
      filters: {},
    });
    expect(text()).toContain('2 free desks');
    expect(
      element.querySelectorAll('[data-test="free-desk-plan"]')
    ).toHaveLength(2);
    const [first] = Array.from(
      element.querySelectorAll('[data-test="free-desk"]')
    );
    expect(first.textContent).toContain('Desk A-1');
    expect(first.textContent).toContain('Window seat');
    expect(first.textContent).toContain('Monitor');
    expect(text()).toContain('Ground floor');
    expect(element.querySelector('#find-desk-person')).toBeNull();
  });

  it('searches with the date, slot and filters of the URL', async () => {
    const date = today();
    await render(EMPLOYED.id, {
      date,
      slot: 'MORNING',
      'prop.monitor': 'true',
    });

    expect(freeDesks).toHaveBeenLastCalledWith(EMPLOYED.id, {
      date,
      slot: 'MORNING',
      filters: { monitor: 'true' },
    });
  });

  it('searches parking spaces with their properties and wording', async () => {
    await render(EMPLOYED.id, {
      type: 'PARKING_SPACE',
      'prop.monitor': 'true',
    });
    const list = vi.mocked(TestBed.inject(DeskPropertiesRepository).list);

    expect(freeDesks).toHaveBeenLastCalledWith(
      EMPLOYED.id,
      expect.objectContaining({ type: 'PARKING_SPACE' })
    );
    expect(list).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'PARKING_SPACE' })
    );
    expect(text()).toContain('2 free parking spaces');
    expect(text()).toContain('Parking space A-1');
  });

  it('switches the type and drops the filters of the previous one', async () => {
    await render(EMPLOYED.id, { 'prop.monitor': 'true' });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    const options = element.querySelectorAll<HTMLElement>(
      '#find-desk-type [role="radio"]'
    );
    expect(options).toHaveLength(3);
    options[1].click();

    expect(navigate).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: { 'prop.monitor': null, type: 'PARKING_SPACE' },
      })
    );
  });

  it('searches rooms for a time range and a minimum of seats', async () => {
    freeDesks.mockReturnValue(
      of([{ ...FREE[0], number: 'R-1', type: 'MEETING_ROOM', capacity: 8 }])
    );
    const date = today();
    await render(EMPLOYED.id, {
      type: 'MEETING_ROOM',
      date,
      start: '14:00',
      end: '15:30',
      capacity: '6',
    });

    expect(freeDesks).toHaveBeenLastCalledWith(EMPLOYED.id, {
      date,
      startTime: '14:00',
      endTime: '15:30',
      minCapacity: 6,
      type: 'MEETING_ROOM',
      filters: {},
    });
    expect(element.querySelector('#find-desk-slot')).toBeNull();
    expect(text()).toContain('Room R-1');
    expect(text()).toContain('8 seats');
    const href = decodeURIComponent(
      element
        .querySelector('[data-test="free-desk"] a')
        ?.getAttribute('href') ?? ''
    );
    expect(href).toContain('type=MEETING_ROOM');
  });

  it('searches rooms for an hour from 9 without times in the URL', async () => {
    await render(EMPLOYED.id, { type: 'MEETING_ROOM', end: '08:00' });

    expect(freeDesks).toHaveBeenLastCalledWith(
      EMPLOYED.id,
      expect.objectContaining({ startTime: '09:00', endTime: '10:00' })
    );
  });

  it('links a result to the desk on the booking page', async () => {
    await render(EMPLOYED.id, { slot: 'AFTERNOON' });

    const link = element.querySelector<HTMLAnchorElement>(
      '[data-test="free-desk"] a'
    );
    const href = decodeURIComponent(link?.getAttribute('href') ?? '');
    expect(href).toContain('floorPlan=hq');
    expect(href).toContain('desk=marker-a1');
    expect(href).toContain('slot=AFTERNOON');
  });

  it('searches for the employee admins select', async () => {
    await render(OWNED.id, { person: 'bob' });

    expect(element.querySelector('#find-desk-person')).not.toBeNull();
    expect(text()).toContain('Desks are searched for Bob Doe.');
    expect(freeDesks).toHaveBeenLastCalledWith(
      OWNED.id,
      expect.objectContaining<Partial<FreeDesksRequestDto>>({
        personId: 'bob',
      })
    );
  });

  it('explains that no desk is free', async () => {
    freeDesks.mockReturnValue(of([]));
    await render(EMPLOYED.id);

    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('No free desk');
    });
  });

  it('explains rejected searches by their codes', async () => {
    freeDesks.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            {
              code: 'PROPERTY_FILTER_INVALID',
              message: 'invalid',
              value: 'prop.size=abc',
            },
          ])
      )
    );
    await render(EMPLOYED.id);

    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('The filter prop.size=abc is invalid.');
    });
  });
});
