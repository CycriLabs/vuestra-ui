import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { FloorPlan } from '@vuestra/pro/floor-editor';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { writeDeskMarker } from '@vuestra/persons/api';
import {
  DeskPropertiesRepository,
  FloorPlansApiService,
  OrganizationsApiService,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import { firstValueFrom, of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { testFloorPlans } from '../testing/test-floor-plans';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { TEST_ORGANIZATIONS, TEST_TEAMS } from '../testing/test-data';
import { FloorPlanEditor } from './floor-plan-editor';
import {
  FloorPlanEditorStore,
  PATH_PARAM_FLOOR_PLAN_ID,
} from './floor-plan-editor-store';

const [OWNED, EMPLOYED] = TEST_ORGANIZATIONS;

describe('FloorPlanEditor', () => {
  let fixture: ComponentFixture<FloorPlanEditor>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let store: FloorPlanEditorStore;
  let confirm: ReturnType<typeof vi.fn>;
  type Mock = ReturnType<typeof vi.fn>;
  let floorPlans: { read: Mock; saveLayout: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );

  async function render(organizationId: string, floorPlanId: string) {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        paramMap: of(
          convertToParamMap({
            [PATH_PARAM_ORGANIZATION_ID]: organizationId,
            [PATH_PARAM_FLOOR_PLAN_ID]: floorPlanId,
          })
        ),
      },
    });
    vi.spyOn(TestBed.inject(DeskPropertiesRepository), 'list').mockReturnValue(
      of([
        {
          key: 'monitor',
          name: 'Monitor',
          type: 'CHECKBOX',
          required: false,
          position: 0,
        },
      ])
    );
    fixture = TestBed.createComponent(FloorPlanEditor);
    portal = renderFeatureShellSlot('actions');
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
    store = fixture.debugElement.injector.get(FloorPlanEditorStore);
  }

  /** The plan with the first desk marker renamed. */
  function renameFirstDesk(plan: FloorPlan, number: string): FloorPlan {
    const [floor, ...floors] = plan.floors;
    const [marker, ...markers] = floor.markers;
    return {
      ...plan,
      floors: [
        {
          ...floor,
          markers: [writeDeskMarker(marker, { number }), ...markers],
        },
        ...floors,
      ],
    };
  }

  beforeEach(async () => {
    confirm = vi.fn(() => of(true));
    floorPlans = {
      read: vi.fn((organizationId: string, floorPlanId: string) => {
        const floorPlan = testFloorPlans(organizationId).find(
          candidate => candidate.id === floorPlanId
        );
        return floorPlan
          ? of(floorPlan)
          : throwError(() => new ApiError('Not Found', 404));
      }),
      saveLayout: vi.fn(
        (
          _organizationId: string,
          _floorPlanId: string,
          payload: { data: { layout: unknown } }
        ) =>
          of({
            ...HQ(),
            version: HQ().version + 1,
            layout: payload.data.layout,
          })
      ),
    };
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        FloorPlanEditor,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en, ...PROPERTIES_TEST_TRANSLATIONS } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: {} },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: toast },
        { provide: FloorPlansApiService, useValue: floorPlans },
        {
          provide: TeamsApiService,
          useValue: {
            list: () =>
              of({ data: TEST_TEAMS, meta: { count: 2, filterCount: 2 } }),
          },
        },
        {
          provide: OrganizationsApiService,
          useValue: {
            read: (id: string) =>
              of(
                TEST_ORGANIZATIONS.find(organization => organization.id === id)
              ),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  const HQ = () => testFloorPlans(OWNED.id)[0];

  it('shows the layout with its bookable desks', async () => {
    await render(OWNED.id, HQ().id);

    expect(text()).toContain('HQ office');
    expect(text()).toContain('12 bookable desks');
    expect(text()).toContain('1 inactive');
    expect(element.querySelector('vp-floor-editor')).not.toBeNull();
    expect(button('Save')!.disabled).toBe(true);
    expect(button('Discard')!.disabled).toBe(true);
  });

  it('links back to the organization', async () => {
    await render(OWNED.id, HQ().id);

    const back = Array.from(portal.querySelectorAll('a')).find(link =>
      link.textContent?.includes('arrow_back')
    );
    expect(back?.getAttribute('href')).toBe(`/organizations/${OWNED.id}`);
  });

  it('tracks changes until they are discarded', async () => {
    await render(OWNED.id, HQ().id);

    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    fixture.detectChanges();

    expect(text()).toContain('Unsaved changes');
    expect(button('Save')!.disabled).toBe(false);

    button('Discard')!.click();
    fixture.detectChanges();
    expect(store.dirty()).toBe(false);
  });

  it('saves the layout with the version it is based on', async () => {
    await render(OWNED.id, HQ().id);
    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    fixture.detectChanges();

    button('Save')!.click();
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled());
    fixture.detectChanges();

    expect(floorPlans.saveLayout).toHaveBeenCalledWith(
      OWNED.id,
      HQ().id,
      expect.objectContaining({
        data: expect.objectContaining({ version: HQ().version }),
      })
    );
    expect(store.dirty()).toBe(false);
  });

  it('reports a version conflict and reloads on request', async () => {
    floorPlans.saveLayout.mockReturnValue(
      throwError(() => new ApiError('Conflict', 409))
    );
    await render(OWNED.id, HQ().id);
    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    fixture.detectChanges();

    button('Save')!.click();
    await vi.waitFor(() => expect(store.conflict()).toBe(true));
    fixture.detectChanges();
    expect(text()).toContain('Someone else changed this floor plan');

    button('Reload')!.click();
    await vi.waitFor(() => expect(floorPlans.read).toHaveBeenCalledTimes(2));
    expect(store.dirty()).toBe(false);
  });

  it('shows the violations reported by the backend', async () => {
    floorPlans.saveLayout.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed.', 400, [
            {
              code: 'DESK_HAS_UPCOMING_BOOKINGS',
              message: 'Desk "A-1" has upcoming bookings.',
              value: HQ().desks![0].markerId,
            },
          ])
      )
    );
    await render(OWNED.id, HQ().id);
    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    fixture.detectChanges();

    button('Save')!.click();
    await vi.waitFor(() => expect(store.layoutErrors()).toHaveLength(1));
    fixture.detectChanges();

    expect(text()).toContain(
      'Desk A-1 has upcoming bookings and cannot be removed'
    );
  });

  it('names the desk and property of rejected values and teams', async () => {
    floorPlans.saveLayout.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed.', 400, [
            {
              code: 'PROPERTY_VALUE_INVALID',
              message: 'invalid',
              source:
                'layout.floors[0].markers[0].data.desk.properties.monitor',
              value: 'yes',
            },
            {
              code: 'DESK_TEAM_INVALID',
              message: 'unknown team',
              source: 'layout.floors[0].markers[0].data.desk.teams[0]',
              value: 'team-gone',
            },
          ])
      )
    );
    await render(OWNED.id, HQ().id);
    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    fixture.detectChanges();

    button('Save')!.click();
    await vi.waitFor(() => expect(store.layoutErrors()).toHaveLength(2));
    fixture.detectChanges();

    expect(text()).toContain(
      'Desk A-100, Monitor: The value yes does not fit the property.'
    );
    expect(text()).toContain(
      'Desk A-100 is bookable for a team that does not exist (anymore).'
    );
  });

  it('cannot save desks with duplicate numbers', async () => {
    await render(OWNED.id, HQ().id);

    store.plan.set(renameFirstDesk(store.plan(), 'A-2'));
    fixture.detectChanges();

    expect(text()).toContain('2 desks need a unique number');
    expect(button('Save')!.disabled).toBe(true);
  });

  it('asks before leaving with unsaved changes', async () => {
    await render(OWNED.id, HQ().id);
    expect(await firstValueFrom(fixture.componentInstance.confirmLeave())).toBe(
      true
    );
    expect(confirm).not.toHaveBeenCalled();

    store.plan.set(renameFirstDesk(store.plan(), 'A-100'));
    await firstValueFrom(fixture.componentInstance.confirmLeave());
    expect(confirm).toHaveBeenCalled();
  });

  it('is read-only for employees', async () => {
    await render(EMPLOYED.id, HQ().id);

    expect(text()).toContain('Read-only floor plan');
    expect(element.querySelector('vp-floor-editor')).toBeNull();
    expect(text()).toContain('Open desk booking');
    const link = Array.from(element.querySelectorAll('a')).find(candidate =>
      candidate.textContent?.includes('Open desk booking')
    );
    expect(link?.getAttribute('href')).toBe(
      `/organizations/desk-booking?organization=${EMPLOYED.id}&floorPlan=${HQ().id}`
    );
  });

  it('reports unknown floor plans', async () => {
    await render(OWNED.id, 'unknown');

    expect(text()).toContain('Floor plan not found');
  });
});
