import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { OrganizationDto } from '@vuestra/persons/api';
import {
  FloorPlansApiService,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { today } from '../desk-booking/desk-booking-model';
import { FloorPlanClosuresDialog } from '../dialogs/floor-plan-closures-dialog';
import { FloorPlanDialog } from '../dialogs/floor-plan-dialog';
import { TEST_ORGANIZATIONS, TEST_TEAMS } from '../testing/test-data';
import { testFloorPlanList } from '../testing/test-floor-plans';
import { FloorPlansSection } from './floor-plans-section';

const [OWNED, EMPLOYED, ARCHIVED] = TEST_ORGANIZATIONS;

@Component({
  imports: [FloorPlansSection],
  template: `<organization-floor-plans [organization]="organization()" />`,
})
class Host {
  readonly organization = signal<OrganizationDto>(OWNED);
}

describe('FloorPlansSection', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;
  type Mock = ReturnType<typeof vi.fn>;
  let floorPlans: { list: Mock; create: Mock; update: Mock; delete: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );
  const rows = () => Array.from(element.querySelectorAll('tbody tr'));

  async function render(organization: OrganizationDto) {
    fixture = TestBed.createComponent(Host);
    fixture.componentInstance.organization.set(organization);
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(false));
    floorPlans = {
      list: vi.fn((organizationId: string) => {
        const data = testFloorPlanList(organizationId);
        return of({
          data,
          meta: {
            count: data.length,
            filterCount: data.length,
            totalCount: data.length,
          },
        });
      }),
      create: vi.fn(() =>
        of({ ...testFloorPlanList(OWNED.id)[0], id: 'new-plan' })
      ),
      update: vi.fn(() => of(testFloorPlanList(OWNED.id)[0])),
      delete: vi.fn(() => of(undefined)),
    };
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        Host,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: FloorPlansApiService, useValue: floorPlans },
        {
          provide: TeamsApiService,
          useValue: {
            list: () =>
              of({ data: TEST_TEAMS, meta: { count: 2, filterCount: 2 } }),
          },
        },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
  });

  it('lists the floor plans with building, floors and desks', async () => {
    await render(OWNED);

    expect(rows()).toHaveLength(2);
    expect(text()).toContain('HQ office');
    expect(text()).toContain('Main building');
    expect(text()).toContain('2nd floor, 3rd floor');
    expect(rows()[0].textContent).toContain('12');
  });

  it('lets admins and owners create, rename and delete plans', async () => {
    await render(OWNED);

    button('Create floor plan')!.click();
    expect(openDialog).toHaveBeenCalledWith(
      FloorPlanDialog,
      expect.objectContaining({ data: {} })
    );

    element
      .querySelector<HTMLButtonElement>('[aria-label="Actions for HQ office"]')!
      .click();
    await fixture.whenStable();
    button('Delete')!.click();
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'persons.floorPlans.deleteConfirmation.message',
        params: { floorPlan: 'HQ office', desks: 12 },
      })
    );
  });

  it('creates a floor plan and opens it in the editor', async () => {
    openDialog.mockReturnValue({
      closed: of({ name: 'HQ', building: 'Main' }),
    });
    await render(OWNED);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    button('Create floor plan')!.click();
    await vi.waitFor(() => expect(navigate).toHaveBeenCalled());

    expect(floorPlans.create).toHaveBeenCalledWith(
      OWNED.id,
      expect.objectContaining({ data: { name: 'HQ', building: 'Main' } })
    );
    expect(navigate).toHaveBeenCalledWith(
      ['floor-plans', 'new-plan', 'edit'],
      expect.anything()
    );
  });

  it('edits a floor plan', async () => {
    openDialog.mockReturnValue({ closed: of({ name: 'HQ 2', building: 'B' }) });
    await render(OWNED);

    element
      .querySelector<HTMLButtonElement>('[aria-label="Actions for HQ office"]')!
      .click();
    await fixture.whenStable();
    button('Edit')!.click();
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled());

    expect(openDialog).toHaveBeenCalledWith(
      FloorPlanDialog,
      expect.objectContaining({
        data: expect.objectContaining({ teams: TEST_TEAMS }),
      })
    );
    expect(floorPlans.update).toHaveBeenCalledWith(
      OWNED.id,
      'b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10',
      expect.objectContaining({ data: { name: 'HQ 2', building: 'B' } })
    );
  });

  it('opens the closures of a floor plan', async () => {
    await render(OWNED);

    element
      .querySelector<HTMLButtonElement>('[aria-label="Actions for HQ office"]')!
      .click();
    await fixture.whenStable();
    button('Closures')!.click();

    expect(openDialog).toHaveBeenCalledWith(
      FloorPlanClosuresDialog,
      expect.objectContaining({
        data: {
          organizationId: OWNED.id,
          floorPlan: expect.objectContaining({ name: 'HQ office' }),
        },
      })
    );
  });

  it('tags the booking rules of the floor plans', async () => {
    const [hq, annex] = testFloorPlanList(OWNED.id);
    floorPlans.list.mockReturnValue(
      of({
        data: [
          {
            ...hq,
            capacityPercent: 50,
            bookableWeekdays: ['MONDAY', 'TUESDAY', 'FRIDAY'],
            closures: [
              {
                id: 'c-1',
                floorPlanId: hq.id,
                from: today(),
                until: today(),
                reason: 'Office move',
              },
            ],
          },
          { ...annex, teamIds: ['team-marketing'], hiddenFromOthers: true },
        ],
        meta: { count: 2, filterCount: 2, totalCount: 2 },
      })
    );
    await render(OWNED);

    expect(rows()[1].textContent).toContain(
      'Only Marketing, hidden from others'
    );
    expect(rows()[0].textContent).not.toContain('Only');
    expect(rows()[0].textContent).toContain('Closed today');
    expect(rows()[0].textContent).toContain('Max. 50 %');
    expect(rows()[0].textContent).toContain('Mon, Tue, Fri');
    expect(rows()[1].textContent).not.toContain('Closed today');
    expect(rows()[1].textContent).not.toContain('Max.');
  });

  it('deletes a floor plan once confirmed', async () => {
    confirm.mockReturnValue(of(true));
    await render(OWNED);

    element
      .querySelector<HTMLButtonElement>('[aria-label="Actions for Annex"]')!
      .click();
    await fixture.whenStable();
    button('Delete')!.click();
    await vi.waitFor(() => expect(floorPlans.delete).toHaveBeenCalled());

    expect(floorPlans.delete).toHaveBeenCalledWith(
      OWNED.id,
      '0c4e2a7b-8d55-4c3e-b1f9-6a2d9e8f7c31'
    );
  });

  it('opens a plan in the editor for admins and owners', async () => {
    await render(OWNED);

    const link = element.querySelector('tbody a')!;
    expect(link.getAttribute('href')).toBe(
      '/floor-plans/b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10/edit'
    );
  });

  it('opens a plan for desk booking for employees', async () => {
    await render(EMPLOYED);

    expect(button('Create floor plan')).toBeUndefined();
    expect(element.querySelector('[aria-label^="Actions for"]')).toBeNull();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    (rows()[1] as HTMLElement).click();

    expect(navigate).toHaveBeenCalledWith(
      ['..', 'desk-booking'],
      expect.objectContaining({
        queryParams: {
          organization: EMPLOYED.id,
          floorPlan: '0c4e2a7b-8d55-4c3e-b1f9-6a2d9e8f7c31',
        },
      })
    );
  });

  it('keeps plans of archived organizations read-only', async () => {
    await render(ARCHIVED);

    expect(button('Create floor plan')).toBeUndefined();
    expect(element.querySelector('tbody a')!.getAttribute('href')).toContain(
      'desk-booking'
    );
  });
});
