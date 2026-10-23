import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { FloorPlan } from '@eam-js/components/floor-editor';
import { ToastService } from '@eam-js/components/toast';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { writeDeskMarker } from '@eam-js/persons/api';
import { OrganizationsApiService } from '@eam-js/persons/data-access';
import { firstValueFrom, of } from 'rxjs';
import en from '../../i18n/en.json';
import { mockFloorPlans } from '../floor-plans/mock-floor-plans';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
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
    fixture = TestBed.createComponent(FloorPlanEditor);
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
    portal = document.createElement('div');
    portal.id = 'persons-shell-actions__portal';
    document.body.appendChild(portal);
    await TestBed.configureTestingModule({
      imports: [
        FloorPlanEditor,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: {} },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: { success: vi.fn() } },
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

  const HQ = () => mockFloorPlans(OWNED.id)[0];

  it('shows the layout with its bookable desks', async () => {
    await render(OWNED.id, HQ().id);

    expect(text()).toContain('HQ office');
    expect(text()).toContain('12 bookable desks');
    expect(text()).toContain('1 inactive');
    expect(element.querySelector('vx-floor-editor')).not.toBeNull();
    expect(button('Save')!.disabled).toBe(true);
    expect(button('Discard')!.disabled).toBe(true);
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
    expect(element.querySelector('vx-floor-editor')).toBeNull();
    expect(text()).toContain('Open desk booking');
  });

  it('reports unknown floor plans', async () => {
    await render(OWNED.id, 'unknown');

    expect(text()).toContain('Floor plan not found');
  });
});
