import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { TeamDto } from '@vuestra/persons/api';
import {
  EmployeesApiService,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { of, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import {
  TEST_EMPLOYEES,
  TEST_ORGANIZATIONS,
  TEST_TEAMS,
} from '../../testing/test-data';
import {
  TeamMembersDialog,
  TeamMembersDialogData,
} from './team-members-dialog';

type Mock = ReturnType<typeof vi.fn>;
const [OWNED] = TEST_ORGANIZATIONS;

const MARKETING: TeamDto = {
  ...TEST_TEAMS[0],
  members: [
    {
      employmentId: 'emp-alice',
      personId: 'person-alice',
      firstName: 'Alice',
      lastName: 'Doe',
      jobTitle: 'Developer',
    },
    {
      employmentId: 'emp-dave',
      personId: 'person-dave',
      firstName: 'Dave',
      lastName: 'Former',
      endDate: '2020-12-31',
    },
  ],
};

describe('TeamMembersDialog', () => {
  let fixture: ComponentFixture<TeamMembersDialog>;
  let element: HTMLElement;
  let teams: { read: Mock; addMembers: Mock; removeMember: Mock };
  let employees: { list: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const component = () =>
    fixture.componentInstance as unknown as {
      selected: { set(ids: string[]): void };
      onAdd(): void;
      candidates(): { value: string; label: string }[];
    };

  async function create(canManage: boolean) {
    const data: TeamMembersDialogData = {
      organizationId: OWNED.id,
      team: TEST_TEAMS[0],
      canManage,
    };
    await TestBed.configureTestingModule({
      imports: [
        TeamMembersDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: DIALOG_DATA, useValue: data },
        { provide: TeamsApiService, useValue: teams },
        { provide: EmployeesApiService, useValue: employees },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamMembersDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  beforeEach(() => {
    teams = {
      read: vi.fn(() => of(MARKETING)),
      addMembers: vi.fn(() => of(MARKETING)),
      removeMember: vi.fn(() => of(undefined)),
    };
    employees = {
      list: vi.fn(() =>
        of({
          data: TEST_EMPLOYEES,
          meta: { count: 5, filterCount: 5 },
        })
      ),
    };
    toast = { success: vi.fn(), error: vi.fn() };
  });

  it('lists the members and marks former employees', async () => {
    await create(true);

    expect(element.querySelectorAll('[data-member]')).toHaveLength(2);
    expect(text()).toContain('Alice Doe');
    expect(text()).toContain('Dave Former Former');
  });

  it('offers the employees who are no members yet', async () => {
    await create(true);

    const offered = component()
      .candidates()
      .map(candidate => candidate.value);
    expect(offered).toContain('emp-olivia');
    expect(offered).not.toContain('emp-alice');
  });

  it('adds the selected employees', async () => {
    await create(true);

    component().selected.set(['emp-olivia', 'emp-adam']);
    component().onAdd();

    await vi.waitFor(() =>
      expect(teams.addMembers).toHaveBeenCalledWith(
        OWNED.id,
        'team-marketing',
        { data: { employmentIds: ['emp-olivia', 'emp-adam'] }, metadata: {} }
      )
    );
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith({
        message: 'persons.teamMembersDialog.notifications.added',
        params: { team: 'Marketing' },
      })
    );
  });

  it('removes a member', async () => {
    await create(true);

    element
      .querySelector<HTMLButtonElement>('[aria-label="Remove Alice Doe"]')
      ?.click();

    await vi.waitFor(() =>
      expect(teams.removeMember).toHaveBeenCalledWith(
        OWNED.id,
        'team-marketing',
        'emp-alice'
      )
    );
  });

  it('explains employees of other organizations', async () => {
    teams.addMembers.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            { code: 'TEAM_MEMBER_NOT_EMPLOYED', message: 'not employed' },
          ])
      )
    );
    await create(true);

    component().selected.set(['emp-other']);
    component().onAdd();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.teamMembersDialog.errors.add',
        message: 'Only employees of the organization can become members.',
      })
    );
  });

  it('shows employees the members only', async () => {
    await create(false);

    expect(employees.list).not.toHaveBeenCalled();
    expect(element.querySelector('[data-test="add-members"]')).toBeNull();
    expect(element.querySelector('[aria-label="Remove Alice Doe"]')).toBeNull();
  });
});
