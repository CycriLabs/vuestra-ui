import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { FavouriteColleagueDto } from '@vuestra/persons/api';
import {
  ColleaguesApiService,
  EmployeesApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { TEST_EMPLOYEES, TEST_ORGANIZATIONS } from '../testing/test-data';
import { MyColleagues } from './my-colleagues';

const [OWNED] = TEST_ORGANIZATIONS;
const [FIRST, SECOND] = TEST_EMPLOYEES;

describe('MyColleagues', () => {
  let fixture: ComponentFixture<MyColleagues>;
  let element: HTMLElement;
  let favourites: FavouriteColleagueDto[];
  let colleagues: {
    list: ReturnType<typeof vi.fn>;
    add: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function render() {
    fixture = TestBed.createComponent(MyColleagues);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    favourites = [
      {
        personId: FIRST.personId,
        firstName: FIRST.firstName,
        lastName: FIRST.lastName,
        organizations: [{ id: OWNED.id, name: OWNED.name }],
        nextBooking: {
          id: 'b-1',
          organizationId: OWNED.id,
          floorPlanId: 'fp-1',
          floorPlanName: 'HQ office',
          floorId: 'f-1',
          deskId: 'd-1',
          deskNumber: 'A-4',
          deskType: 'DESK',
          date: '2026-11-09',
          slot: 'MORNING',
          person: { id: FIRST.personId, firstName: FIRST.firstName },
        },
      },
    ];
    colleagues = {
      list: vi.fn(() => of(favourites)),
      add: vi.fn((personId: string) => {
        const employee = TEST_EMPLOYEES.find(e => e.personId === personId)!;
        const added = {
          personId,
          firstName: employee.firstName,
          lastName: employee.lastName,
          organizations: [],
        };
        favourites = [...favourites, added];
        return of(added);
      }),
      remove: vi.fn((personId: string) => {
        favourites = favourites.filter(f => f.personId !== personId);
        return of(undefined);
      }),
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: { persons: en, 'deskBookingSlot.morning': 'Morning' },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
        { provide: ColleaguesApiService, useValue: colleagues },
        {
          provide: EmployeesApiService,
          useValue: {
            list: () =>
              of({
                data: TEST_EMPLOYEES,
                meta: { count: 2, filterCount: 2, totalCount: 2 },
              }),
          },
        },
        {
          provide: OrganizationsApiService,
          useValue: {
            list: () =>
              of({
                data: [OWNED],
                meta: { count: 1, filterCount: 1, totalCount: 1 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  it('lists the favourites with their next booking', async () => {
    await render();

    const cards = element.querySelectorAll('[data-test="colleague"]');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain(FIRST.firstName);
    expect(cards[0].textContent).toContain(OWNED.name);
    expect(text()).toContain('desk A-4, HQ office');
    const link = cards[0].querySelector('a')!;
    expect(link.getAttribute('href')).toContain('floorPlan=fp-1');
    expect(link.getAttribute('href')).toContain('date=2026-11-09');
  });

  it('adds an employee who is no favourite yet', async () => {
    await render();

    const component = fixture.componentInstance as unknown as {
      candidateOptions: () => { value: string }[];
      candidate: { set: (value: string) => void };
    };
    expect(component.candidateOptions().map(option => option.value)).toEqual(
      TEST_EMPLOYEES.filter(e => e.personId !== FIRST.personId).map(
        e => e.personId
      )
    );
    component.candidate.set(SECOND.personId);
    fixture.detectChanges();
    element
      .querySelector<HTMLButtonElement>('[data-test="add-colleague"]')!
      .click();
    await settle();

    expect(colleagues.add).toHaveBeenCalledWith(SECOND.personId);
    await vi.waitFor(async () => {
      await settle();
      expect(element.querySelectorAll('[data-test="colleague"]')).toHaveLength(
        2
      );
    });
  });

  it('removes a favourite', async () => {
    await render();

    element
      .querySelector<HTMLButtonElement>('[data-test="colleague"] button')!
      .click();
    await vi.waitFor(async () => {
      await settle();
      expect(
        element.querySelector('[data-test="no-colleagues"]')
      ).not.toBeNull();
    });
    expect(colleagues.remove).toHaveBeenCalledWith(FIRST.personId);
  });
});
