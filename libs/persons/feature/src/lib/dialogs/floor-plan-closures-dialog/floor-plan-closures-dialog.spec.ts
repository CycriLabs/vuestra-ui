import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FloorPlanClosureDto } from '@vuestra/persons/api';
import { FloorPlansApiService } from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../../i18n/en.json';
import { testFloorPlans } from '../../testing/test-floor-plans';
import { FloorPlanClosuresDialog } from './floor-plan-closures-dialog';

const ORGANIZATION = 'org-1';
const FLOOR_PLAN = testFloorPlans(ORGANIZATION)[0];
const CLOSURE: FloorPlanClosureDto = {
  id: 'closure-1',
  floorPlanId: FLOOR_PLAN.id,
  from: '2099-12-24',
  until: '2099-12-31',
  reason: 'Holidays',
};

describe('FloorPlanClosuresDialog', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<FloorPlanClosuresDialog>;
  let element: HTMLElement;
  let floorPlans: { closures: Mock; addClosure: Mock; removeClosure: Mock };
  let confirm: Mock;
  let toast: { success: Mock; error: Mock };

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#floor-plan-closure-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const closures = () => element.querySelectorAll('[data-closure]');

  async function create(existing: FloorPlanClosureDto[]) {
    floorPlans = {
      closures: vi.fn(() => of(existing)),
      addClosure: vi.fn(() => of({ ...CLOSURE, id: 'closure-2' })),
      removeClosure: vi.fn(() => of(undefined)),
    };
    confirm = vi.fn(() => of(true));
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        FloorPlanClosuresDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close: vi.fn() } },
        {
          provide: DIALOG_DATA,
          useValue: { organizationId: ORGANIZATION, floorPlan: FLOOR_PLAN },
        },
        { provide: FloorPlansApiService, useValue: floorPlans },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FloorPlanClosuresDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  async function enter(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  it('lists the upcoming closures with their reason', async () => {
    await create([CLOSURE]);

    expect(text()).toContain(`Closures of ${FLOOR_PLAN.name}`);
    expect(closures()).toHaveLength(1);
    expect(closures()[0].textContent).toContain('Dec 24, 2099 – Dec 31, 2099');
    expect(closures()[0].textContent).toContain('Holidays');
  });

  it('says when there are no closures', async () => {
    await create([]);

    expect(text()).toContain('No upcoming closures.');
  });

  it('adds a closure', async () => {
    await create([]);

    await enter('from', '12/24/2099');
    await enter('until', '12/26/2099');
    await enter('reason', ' Office move ');
    await submit();
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled());

    expect(floorPlans.addClosure).toHaveBeenCalledWith(
      ORGANIZATION,
      FLOOR_PLAN.id,
      {
        data: {
          from: '2099-12-24',
          until: '2099-12-26',
          reason: 'Office move',
        },
        metadata: {},
      }
    );
    expect(input('reason').value).toBe('');
  });

  it('rejects an end before the start', async () => {
    await create([]);

    await enter('from', '12/24/2099');
    await enter('until', '12/23/2099');
    await submit();

    expect(floorPlans.addClosure).not.toHaveBeenCalled();
    expect(text()).toContain('The end must not be before the start.');
  });

  it('removes a closure once confirmed', async () => {
    await create([CLOSURE]);

    element
      .querySelector<HTMLButtonElement>(
        '[aria-label="Remove closure Dec 24, 2099 – Dec 31, 2099"]'
      )!
      .click();
    await vi.waitFor(() =>
      expect(floorPlans.removeClosure).toHaveBeenCalledWith(
        ORGANIZATION,
        FLOOR_PLAN.id,
        CLOSURE.id
      )
    );

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { period: 'Dec 24, 2099 – Dec 31, 2099' },
      })
    );
  });
});
