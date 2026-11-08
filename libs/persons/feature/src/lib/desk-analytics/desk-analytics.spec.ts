import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { OccupancyDto, PresenceReportDto } from '@vuestra/persons/api';
import {
  DeskAnalyticsApiService,
  DeskBookingSettingsApiService,
  FloorPlansApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { testFloorPlanList } from '../testing/test-floor-plans';
import { DeskAnalytics } from './desk-analytics';
import { defaultRange } from './desk-analytics-model';
import { PATH_PARAM_ANALYTICS_TAB } from './desk-analytics-store';

const [OWNED, EMPLOYED] = TEST_ORGANIZATIONS;
const [HQ] = testFloorPlanList(OWNED.id);

@Component({ template: 'organization' })
class OrganizationPage {}

const OCCUPANCY: OccupancyDto = {
  from: '2026-11-09',
  to: '2026-11-10',
  bookingsToday: 3,
  bookingsThisWeek: 11,
  days: [
    {
      date: '2026-11-09',
      floorPlanId: HQ.id,
      floorPlanName: 'HQ office',
      bookedSlots: 6,
      bookableSlots: 24,
    },
    {
      date: '2026-11-10',
      floorPlanId: HQ.id,
      floorPlanName: 'HQ office',
      bookedSlots: 12,
      bookableSlots: 24,
    },
  ],
  weekdays: (
    [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
      'SUNDAY',
    ] as const
  ).map((weekday, index) => ({
    weekday,
    bookedSlots: index === 0 ? 6 : index === 1 ? 12 : 0,
    bookableSlots: index < 5 ? 24 : 0,
  })),
};

const REPORT: PresenceReportDto = {
  from: '2026-11-09',
  to: '2026-11-10',
  persons: [
    {
      person: { id: 'anna', firstName: 'Anna', lastName: 'Schmidt' },
      entries: [
        {
          date: '2026-11-10',
          slot: 'MORNING',
          floorPlanName: 'HQ office',
          deskNumber: 'A-1',
        },
      ],
    },
  ],
};

describe('DeskAnalytics', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let actions: HTMLElement;
  let analytics: Record<
    'occupancy' | 'presence' | 'exportOccupancy' | 'exportPresence',
    Mock
  >;
  let presenceReportEnabled: boolean;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const url = () => TestBed.inject(Router).url;

  async function open(path: string, ready: () => void) {
    harness = await RouterTestingHarness.create();
    actions = renderFeatureShellSlot('actions');
    await harness.navigateByUrl(path);
    element = harness.routeNativeElement!;
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(async () => {
      await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
      harness.detectChanges();
      ready();
    });
  }

  beforeAll(() => {
    globalThis.ResizeObserver ??= class {
      observe() {
        return undefined;
      }
      unobserve() {
        return undefined;
      }
      disconnect() {
        return undefined;
      }
    } as unknown as typeof ResizeObserver;
  });

  beforeEach(async () => {
    presenceReportEnabled = true;
    analytics = {
      occupancy: vi.fn(() => of(OCCUPANCY)),
      presence: vi.fn(() => of(REPORT)),
      exportOccupancy: vi.fn(() => of(new Blob(['csv']))),
      exportPresence: vi.fn(() => of(new Blob(['csv']))),
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideRouter([
          {
            path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-analytics/:${PATH_PARAM_ANALYTICS_TAB}`,
            component: DeskAnalytics,
          },
          {
            path: `:${PATH_PARAM_ORGANIZATION_ID}`,
            component: OrganizationPage,
          },
        ]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
        { provide: DeskAnalyticsApiService, useValue: analytics },
        {
          provide: DeskBookingSettingsApiService,
          useValue: {
            read: (organizationId: string) =>
              of({ organizationId, presenceReportEnabled }),
          },
        },
        {
          provide: FloorPlansApiService,
          useValue: {
            list: (organizationId: string) =>
              of({
                data: testFloorPlanList(organizationId),
                meta: { count: 2, filterCount: 2, totalCount: 2 },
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

  afterEach(() => actions.remove());

  it('shows the occupancy of the last four weeks', async () => {
    await open(`/${OWNED.id}/desk-analytics/occupancy`, () =>
      expect(element.querySelector('desk-occupancy')).not.toBeNull()
    );

    expect(analytics['occupancy']).toHaveBeenCalledWith(OWNED.id, {
      ...defaultRange(),
      floorPlan: null,
    });
    expect(
      element.querySelector('[data-test="kpi-today"]')?.textContent
    ).toContain('3');
    expect(
      element.querySelector('[data-test="kpi-thisWeek"]')?.textContent
    ).toContain('11');
    expect(
      element.querySelector('[data-test="kpi-rangeOccupancy"]')?.textContent
    ).toContain('37.5%');
    expect(
      element.querySelector('[data-test="floor-plan-occupancy"]')?.textContent
    ).toContain('HQ office');
    expect(element.querySelectorAll('vc-chart')).toHaveLength(2);
  });

  it('filters by the range and floor plan of the URL and exports them', async () => {
    await open(
      `/${OWNED.id}/desk-analytics/occupancy?from=2026-11-09&to=2026-11-10&floorPlan=${HQ.id}`,
      () => expect(element.querySelector('desk-occupancy')).not.toBeNull()
    );
    const request = { from: '2026-11-09', to: '2026-11-10', floorPlan: HQ.id };
    expect(analytics['occupancy']).toHaveBeenCalledWith(OWNED.id, request);

    URL.createObjectURL = vi.fn(() => 'blob:csv');
    URL.revokeObjectURL = vi.fn();
    actions.querySelector<HTMLButtonElement>('[data-test="export"]')!.click();

    await vi.waitFor(() =>
      expect(analytics['exportOccupancy']).toHaveBeenCalledWith(
        OWNED.id,
        request
      )
    );
  });

  it('filters by the desk type of the URL and counts rooms in hours', async () => {
    await open(
      `/${OWNED.id}/desk-analytics/occupancy?from=2026-11-09&to=2026-11-10&type=MEETING_ROOM`,
      () => expect(element.querySelector('desk-occupancy')).not.toBeNull()
    );

    expect(analytics['occupancy']).toHaveBeenLastCalledWith(OWNED.id, {
      from: '2026-11-09',
      to: '2026-11-10',
      floorPlan: null,
      type: 'MEETING_ROOM',
    });
    expect(text()).toContain('Booked hours in the range');
    // only the annex has meeting rooms
    expect(
      element.querySelectorAll('#desk-analytics-type [role="radio"]')
    ).toHaveLength(3);
  });

  it('shows the time ranges of rooms in the presence report', async () => {
    analytics['presence'].mockReturnValue(
      of({
        ...REPORT,
        persons: REPORT.persons.map(person => ({
          ...person,
          entries: person.entries.map(entry => ({
            ...entry,
            startTime: '09:00:00',
            endTime: '10:30:00',
          })),
        })),
      })
    );
    await open(
      `/${OWNED.id}/desk-analytics/presence?from=2026-11-09&to=2026-11-10&type=MEETING_ROOM`,
      () =>
        expect(
          element.querySelectorAll('[data-test="presence-row"]')
        ).toHaveLength(1)
    );

    const row = element.querySelector('[data-test="presence-row"]')!;
    expect(
      row.querySelector('[data-test="presence-entry"]')?.textContent?.trim()
    ).toBe('09:00–10:30');
    expect(row.textContent).toContain('1.5');
    expect(text()).toContain('Hours');
  });

  it('does not request ranges the backend rejects', async () => {
    await open(
      `/${OWNED.id}/desk-analytics/presence?from=2026-01-01&to=2026-12-31`,
      () =>
        expect(
          element.querySelector('[data-test="range-invalid"]')
        ).not.toBeNull()
    );

    expect(text()).toContain('at most 93 days');
    expect(analytics['presence']).not.toHaveBeenCalled();
  });

  it('shows who booked which day in the presence report', async () => {
    await open(
      `/${OWNED.id}/desk-analytics/presence?from=2026-11-09&to=2026-11-10`,
      () =>
        expect(
          element.querySelectorAll('[data-test="presence-row"]')
        ).toHaveLength(1)
    );

    const row = element.querySelector('[data-test="presence-row"]')!;
    expect(row.textContent).toContain('Anna Schmidt');
    const entry = row.querySelector('[data-test="presence-entry"]')!;
    expect(entry.textContent?.trim()).toBe('AM');
    expect(entry.getAttribute('title')).toBe('HQ office · A-1');
  });

  it('explains a turned off presence report', async () => {
    presenceReportEnabled = false;
    await open(`/${OWNED.id}/desk-analytics/presence`, () =>
      expect(
        element.querySelector('[data-test="presence-disabled"]')
      ).not.toBeNull()
    );

    expect(analytics['presence']).not.toHaveBeenCalled();
    expect(
      actions.querySelector<HTMLButtonElement>('[data-test="export"]')!.disabled
    ).toBe(true);
  });

  it('sends employees back to the organization', async () => {
    harness = await RouterTestingHarness.create();
    actions = renderFeatureShellSlot('actions');
    await harness.navigateByUrl(`/${EMPLOYED.id}/desk-analytics/occupancy`);

    await vi.waitFor(() => expect(url()).toBe(`/${EMPLOYED.id}`));
    expect(analytics['occupancy']).not.toHaveBeenCalled();
  });
});
