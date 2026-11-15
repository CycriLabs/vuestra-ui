import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { EmployeeDto } from '@vuestra/persons/api';
import {
  DeskBookingsApiService,
  EmployeesApiService,
  FloorPlansApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { PATH_PARAM_BOOKING_STATUS } from '../my-desk-bookings/my-desk-bookings-store';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { FakeDeskBookings } from '../testing/fake-desk-bookings';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { testFloorPlanList, testFloorPlans } from '../testing/test-floor-plans';
import { OrganizationDeskBookings } from './organization-desk-bookings';
import { OrganizationDeskBookingsStore } from './organization-desk-bookings-store';

const [OWNED, EMPLOYED] = TEST_ORGANIZATIONS;
const HQ = testFloorPlans(OWNED.id)[0];

@Component({ template: 'organization' })
class OrganizationPage {}

function employee(personId: string, firstName: string): EmployeeDto {
  return {
    employmentId: `employment-${personId}`,
    personId,
    firstName,
    lastName: 'Doe',
    role: 'EMPLOYEE',
    loginStatus: 'CONNECTED',
  };
}

describe('OrganizationDeskBookings', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let actions: HTMLElement;
  let confirm: Mock;
  let fake: FakeDeskBookings;

  const rows = () =>
    Array.from(element.querySelectorAll('tbody tr')).filter(
      row => !row.querySelector('td[colspan]')
    );
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const url = () => TestBed.inject(Router).url;
  const chips = () =>
    Array.from(element.querySelectorAll('[vx-filter-chip]')).map(
      chip => chip.textContent?.replace(/add|expand_more/g, '').trim() ?? ''
    );
  const cancelButtons = () =>
    Array.from(element.querySelectorAll('tbody button')).filter(
      button => button.textContent?.trim() === 'Cancel'
    ) as HTMLButtonElement[];

  async function open(path: string, expectedRows: number) {
    harness = await RouterTestingHarness.create();
    actions = renderFeatureShellSlot('actions');
    await harness.navigateByUrl(path, OrganizationDeskBookings);
    element = harness.routeNativeElement!;
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(expectedRows);
  }

  beforeEach(async () => {
    confirm = vi.fn(() => of(true));
    fake = new FakeDeskBookings(OWNED.id);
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
        provideFeatureShellSlotsTesting(),
        provideRouter([
          {
            path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-bookings/:${PATH_PARAM_BOOKING_STATUS}`,
            component: OrganizationDeskBookings,
          },
          {
            path: `:${PATH_PARAM_ORGANIZATION_ID}`,
            component: OrganizationPage,
          },
        ]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ConfirmationService, useValue: { open: confirm } },
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
        { provide: DeskBookingsApiService, useValue: fake },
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
            read: () => of(HQ),
          },
        },
        {
          provide: EmployeesApiService,
          useValue: {
            list: () =>
              of({
                data: [
                  employee('me', 'Alice'),
                  employee('bob', 'Bob'),
                  employee('carla', 'Carla'),
                ],
                meta: { count: 3, filterCount: 3, totalCount: 3 },
              }),
          },
        },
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

  afterEach(() => actions?.remove());

  it('lists the upcoming bookings of everyone with who booked them', async () => {
    await open(`/${OWNED.id}/desk-bookings/upcoming`, 5);

    // today: A-3 for the full day, A-2 in the morning, A-4 in the afternoon
    expect(rows()[0].textContent).toContain('A-3');
    expect(rows()[0].textContent).toContain('Carla Diaz');
    expect(rows()[0].textContent).toContain('Alice Doe');
    expect(rows()[1].textContent).toContain('Bob Doe');
    expect(rows()[1].textContent).toContain('Themselves');
    expect(cancelButtons()).toHaveLength(5);
  });

  it('filters by the person of the URL', async () => {
    await open(`/${OWNED.id}/desk-bookings/upcoming?person=bob`, 1);

    expect(rows()[0].textContent).toContain('A-2');
    expect(text()).toContain('Clear filters');
    expect(
      Array.from(actions.querySelectorAll('a'))
        .find(link => link.textContent?.includes('New booking'))
        ?.getAttribute('href')
    ).toBe(`/desk-booking?organization=${OWNED.id}&person=bob`);
  });

  it('filters by the desk type of the URL', async () => {
    await open(`/${OWNED.id}/desk-bookings/upcoming?type=PARKING_SPACE`, 0);

    expect(text()).toContain('Clear filters');
  });

  it('filters by the floor plan and desk of the URL', async () => {
    const desk = HQ.desks!.find(candidate => candidate.number === 'B-1')!;
    await open(
      `/${OWNED.id}/desk-bookings/upcoming?floorPlan=${HQ.id}&desk=${desk.id}`,
      1
    );

    expect(rows()[0].textContent).toContain('B-1');
    expect(chips()).toContain('Desk B-1');
  });

  it('clears the desk when the floor plan changes', async () => {
    const desk = HQ.desks!.find(candidate => candidate.number === 'B-1')!;
    await open(
      `/${OWNED.id}/desk-bookings/upcoming?floorPlan=${HQ.id}&desk=${desk.id}&page=2`,
      0
    );

    harness.routeDebugElement?.injector
      .get(OrganizationDeskBookingsStore)
      .filters.set({ floorPlan: null });
    await settleFixture(harness.fixture);

    expect(url()).toBe(`/${OWNED.id}/desk-bookings/upcoming`);
    expect(chips()).not.toContain('Desk');
    expect(rows()).toHaveLength(5);
  });

  it('filters by the days of the URL', async () => {
    await open(
      `/${OWNED.id}/desk-bookings/upcoming?date=2000-01-01..2000-01-02`,
      0
    );

    expect(text()).toContain('Clear filters');
  });

  it('cancels a booking once confirmed, naming the person', async () => {
    await open(`/${OWNED.id}/desk-bookings/upcoming`, 5);

    cancelButtons()[1].click();
    await settleFixture(harness.fixture);
    expect(rows()).toHaveLength(4);

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({ person: 'Bob Doe', desk: 'A-2' }),
      })
    );
  });

  it('exports the bookings of the filters as CSV', async () => {
    const exported = vi.spyOn(fake, 'export');
    URL.createObjectURL = vi.fn(() => 'blob:bookings');
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    await open(`/${OWNED.id}/desk-bookings/upcoming?person=bob`, 1);

    Array.from(actions.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Export CSV'))!
      .click();
    await settleFixture(harness.fixture);

    expect(exported).toHaveBeenCalledWith(
      OWNED.id,
      expect.objectContaining({ status: 'UPCOMING', person: ['bob'] })
    );
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });

  it('lists completed bookings read-only', async () => {
    await open(`/${OWNED.id}/desk-bookings/completed`, 2);

    expect(cancelButtons()).toHaveLength(0);
    expect(text()).not.toContain('Show on plan');
  });

  it('sends employees back to the organization', async () => {
    harness = await RouterTestingHarness.create();
    actions = renderFeatureShellSlot('actions');
    await harness.navigateByUrl(`/${EMPLOYED.id}/desk-bookings/upcoming`);

    await settleFixture(harness.fixture);
    expect(url()).toBe(`/${EMPLOYED.id}`);
  });
});
