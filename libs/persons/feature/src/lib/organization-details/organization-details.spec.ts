import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { EmployeesRequestParamDto } from '@vuestra/persons/api';
import {
  DeskBookingSettingsApiService,
  DeskPropertiesRepository,
  EmployeesApiService,
  FloorPlansApiService,
  OrganizationsApiService,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { By } from '@angular/platform-browser';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { AddEmployeeDialog } from '../dialogs/employee-dialog';
import {
  TEST_EMPLOYEES,
  TEST_ORGANIZATIONS,
  TEST_TEAMS,
} from '../testing/test-data';
import { OrganizationEmployeesCard } from './organization-employees-card';
import { OrganizationDetails } from './organization-details';
import { PATH_PARAM_ORGANIZATION_ID } from './organization-details-store';

const [OWNED, EMPLOYED] = TEST_ORGANIZATIONS;

describe('OrganizationDetails', () => {
  let fixture: ComponentFixture<OrganizationDetails>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;
  type Mock = ReturnType<typeof vi.fn>;
  let organizations: { read: Mock; update: Mock; archive: Mock; restore: Mock };
  let employees: { list: Mock; add: Mock; update: Mock; remove: Mock };
  let toast: { success: Mock; error: Mock };

  /** The employees of the owned organization, as the backend filters them. */
  const list = (_: string, params: EmployeesRequestParamDto) => {
    const search = params.search?.toLowerCase();
    const data = TEST_EMPLOYEES.filter(
      employee =>
        (params.includeFormer || employee.employmentId !== 'emp-dave') &&
        (!params.teamId ||
          employee.teams?.some(team => team.id === params.teamId)) &&
        (!search ||
          `${employee.firstName} ${employee.lastName}`
            .toLowerCase()
            .includes(search))
    );
    return of({
      data,
      meta: {
        count: data.length,
        filterCount: data.length,
        totalCount: data.length,
      },
    });
  };

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  async function render(organizationId: string) {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        paramMap: of(
          convertToParamMap({ [PATH_PARAM_ORGANIZATION_ID]: organizationId })
        ),
      },
    });
    vi.spyOn(TestBed.inject(DeskPropertiesRepository), 'list').mockReturnValue(
      of([])
    );
    fixture = TestBed.createComponent(OrganizationDetails);
    portal = renderFeatureShellSlot('actions');
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
    await settle();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(false));
    organizations = {
      read: vi.fn((id: string) => {
        const organization = TEST_ORGANIZATIONS.find(o => o.id === id);
        return organization
          ? of(organization)
          : throwError(() => new ApiError('Not Found', 404));
      }),
      update: vi.fn(() => of(OWNED)),
      archive: vi.fn(() => of({ ...OWNED, status: 'ARCHIVED' })),
      restore: vi.fn(() => of(OWNED)),
    };
    employees = {
      list: vi.fn(list),
      add: vi.fn(() => of(TEST_EMPLOYEES[2])),
      update: vi.fn(() => of(TEST_EMPLOYEES[2])),
      remove: vi.fn(() => of(undefined)),
    };
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        OrganizationDetails,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              ...PROPERTIES_TEST_TRANSLATIONS,
              'organizationRole.owner': 'Owner',
              'organizationRole.admin': 'Admin',
              'organizationRole.employee': 'Employee',
              'loginStatus.connected': 'Connected',
              'loginStatus.notConnected': 'Not yet logged in',
              'loginStatus.noEmail': 'No email',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ActivatedRoute, useValue: {} },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: OrganizationsApiService, useValue: organizations },
        { provide: EmployeesApiService, useValue: employees },
        {
          provide: FloorPlansApiService,
          useValue: {
            list: () =>
              of({
                data: [],
                meta: { count: 0, filterCount: 0, totalCount: 0 },
              }),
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
          provide: TeamsApiService,
          useValue: {
            list: () =>
              of({
                data: TEST_TEAMS,
                meta: { count: 2, filterCount: 2, totalCount: 2 },
              }),
          },
        },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the organization and its current employees', async () => {
    await render(OWNED.id);

    expect(text()).toContain('CycriLabs GmbH');
    expect(text()).toContain('Kaiserstraße 1, 76131 Karlsruhe');
    expect(text()).toContain('office@cycrilabs.com');
    expect(text()).toContain('Olivia Owner');
    expect(text()).toContain('since Jan 1, 2020');
    expect(text()).toContain('Mar 1, 2026 – Dec 31, 2026');
    expect(text()).toContain('Not yet logged in');
    expect(text()).toContain('No email');
    expect(text()).not.toContain('Dave Former');
    expect(text()).toContain('Desk Properties');
  });

  it('offers the owner to edit, archive and manage employees', async () => {
    await render(OWNED.id);

    expect(button('Edit')).toBeDefined();
    expect(button('Archive')).toBeDefined();

    button('Add Employee')!.click();
    expect(openDialog).toHaveBeenCalledWith(
      AddEmployeeDialog,
      expect.objectContaining({ data: { myRole: 'OWNER' } })
    );

    button('Archive')!.click();
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { organization: 'CycriLabs GmbH' },
      })
    );
  });

  it('shows employees no actions', async () => {
    await render(EMPLOYED.id);

    expect(text()).toContain('Vuestra Consulting AG');
    expect(button('Edit')).toBeUndefined();
    expect(button('Archive')).toBeUndefined();
    expect(button('Add Employee')).toBeUndefined();
    expect(text()).not.toContain('Actions');
    expect(text()).not.toContain('Desk Properties');
  });

  it('shows former employees on request and searches', async () => {
    await render(OWNED.id);

    element
      .querySelector<HTMLButtonElement>('#organization-employees-former')!
      .click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('Dave Former');
    });

    const search = element.querySelector<HTMLInputElement>(
      '#organization-employees-search'
    )!;
    search.value = 'carter';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).not.toContain('Olivia Owner');
    });
    expect(text()).toContain('Carol Carter');
  });

  it('shows the teams of employees and filters by team', async () => {
    await render(OWNED.id);

    expect(text()).toContain('Teams');
    // the teams load next to the employees, which can take longer on CI
    await vi.waitFor(async () => {
      await fixture.whenStable();
      const alice = Array.from(element.querySelectorAll('tr')).find(row =>
        row.textContent?.includes('Alice Doe')
      );
      expect(alice?.textContent ?? '').toContain('Marketing');
      expect(text()).toContain('Sales');
    });

    (
      fixture.debugElement.query(By.directive(OrganizationEmployeesCard))
        .componentInstance as { store: { setTeamId(id: string): void } }
    ).store.setTeamId('team-marketing');
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).not.toContain('Olivia Owner');
    });
    expect(employees.list).toHaveBeenLastCalledWith(
      OWNED.id,
      expect.objectContaining({ teamId: 'team-marketing' })
    );
    expect(text()).toContain('Alice Doe');
  });

  it('reports unknown organizations as not found', async () => {
    await render('unknown');

    expect(text()).toContain('Organization not found');
  });

  it('saves the changes of the organization dialog', async () => {
    const changes = { name: 'CycriLabs AG', email: null, address: null };
    openDialog.mockReturnValue({ closed: of(changes) });
    await render(OWNED.id);

    button('Edit')!.click();

    await vi.waitFor(() =>
      expect(organizations.update).toHaveBeenCalledWith(OWNED.id, {
        data: changes,
        metadata: {},
      })
    );
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled());
  });

  it('archives the organization once confirmed', async () => {
    confirm.mockReturnValue(of(true));
    await render(OWNED.id);

    button('Archive')!.click();

    await vi.waitFor(() =>
      expect(organizations.archive).toHaveBeenCalledWith(OWNED.id)
    );
  });

  it('reports a rejected change, e.g. of the owner role, as toast', async () => {
    openDialog.mockReturnValue({ closed: of({ firstName: 'Eve' }) });
    employees.add.mockReturnValue(
      throwError(
        () =>
          new ApiError('Only owners may grant or revoke the role owner.', 403)
      )
    );
    await render(OWNED.id);

    button('Add Employee')!.click();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.organizationDetails.errors.addEmployee',
        message: 'Only owners may grant or revoke the role owner.',
      })
    );
  });

  it('removes an employee once confirmed', async () => {
    confirm.mockReturnValue(of(true));
    await render(OWNED.id);

    (
      fixture.debugElement.query(By.directive(OrganizationEmployeesCard))
        .componentInstance as {
        onRemoveEmployee(employee: unknown): void;
      }
    ).onRemoveEmployee(TEST_EMPLOYEES[2]);

    await vi.waitFor(() =>
      expect(employees.remove).toHaveBeenCalledWith(OWNED.id, 'emp-alice')
    );
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { organization: 'CycriLabs GmbH', name: 'Alice Doe' },
      })
    );
  });
});
