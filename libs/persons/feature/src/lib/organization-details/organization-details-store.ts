import { computed, inject, Injectable, Injector, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CollectionDto } from '@eam-js/backend/api';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { TableState } from '@eam-js/components/table';
import { ApiError, injectQuery, keepPreviousData } from '@eam-js/core/http';
import {
  AddEmployeeDto,
  CreateOrganizationDto,
  EmployeeDto,
  EmployeesRequestParamDto,
  OrganizationDto,
  UpdateEmploymentDto,
} from '@eam-js/persons/api';
import {
  EMPLOYEES_KEYS,
  ORGANIZATIONS_KEYS,
} from '@eam-js/persons/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { debounceTime, map, Observable } from 'rxjs';
import {
  AddEmployeeDialog,
  EditEmploymentDialog,
  EditEmploymentDialogData,
  EmploymentDialogData,
} from '../dialogs/employee-dialog';
import {
  OrganizationDialog,
  OrganizationDialogData,
} from '../dialogs/organization-dialog';
import { MOCK_EMPLOYEES, MOCK_ORGANIZATIONS } from '../mock-data';

export const PATH_PARAM_ORGANIZATION_ID = 'organizationId';

const SEARCH_DEBOUNCE = 300;
const TODAY = () => new Date().toISOString().slice(0, 10);

/** Mock of the employees request, until it is attached to the API. */
function mockEmployees(
  params: EmployeesRequestParamDto
): CollectionDto<EmployeeDto> {
  const search = params.search?.trim().toLowerCase();
  const matches = MOCK_EMPLOYEES.filter(
    employee =>
      (params.includeFormer ||
        !employee.endDate ||
        employee.endDate >= TODAY()) &&
      (!search ||
        [employee.firstName, employee.lastName, employee.email]
          .filter(Boolean)
          .some(value => value!.toLowerCase().includes(search)))
  );
  const skip = params.$skip ?? 0;
  const data = matches.slice(skip, skip + (params.$top ?? matches.length));
  return {
    data,
    meta: {
      count: data.length,
      filterCount: matches.length,
      totalCount: matches.length,
    },
  };
}

@Injectable()
export class OrganizationDetailsStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);

  readonly organizationId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map(params => params.get(PATH_PARAM_ORGANIZATION_ID) ?? '')
    ),
    { initialValue: '' }
  );

  readonly organizationQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: ORGANIZATIONS_KEYS.organization(id),
      queryFn: async (): Promise<OrganizationDto> => {
        const organization = MOCK_ORGANIZATIONS.find(o => o.id === id);
        if (!organization) {
          throw new ApiError('Organization not found', 404);
        }
        return organization;
      },
      enabled: !!id,
      retry: false,
    };
  });

  readonly organization = computed(() => this.organizationQuery.data());
  readonly notFound = computed(
    () => (this.organizationQuery.error() as ApiError | null)?.status === 404
  );
  /** Admins and owners manage active organizations and their employees. */
  readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      !!organization &&
      organization.status === 'ACTIVE' &&
      organization.myRole !== 'EMPLOYEE'
    );
  });
  /** Only owners archive and restore organizations. */
  readonly isOwner = computed(() => this.organization()?.myRole === 'OWNER');

  readonly search = signal('');
  readonly includeFormer = signal(false);
  /** Page of the employees table; the first page is 1. */
  readonly tableState = signal<TableState>({
    pageIndex: 1,
    pageSize: 25,
    sort: null,
  });

  private readonly debouncedSearch = toSignal(
    toObservable(this.search).pipe(debounceTime(SEARCH_DEBOUNCE)),
    { initialValue: '' }
  );

  private readonly employeesParams = computed<EmployeesRequestParamDto>(() => {
    const { pageIndex, pageSize } = this.tableState();
    return {
      search: this.debouncedSearch() || undefined,
      includeFormer: this.includeFormer() || undefined,
      $top: pageSize,
      $skip: (pageIndex - 1) * pageSize,
    };
  });

  readonly employeesQuery = injectQuery(() => {
    const id = this.organizationId();
    const params = this.employeesParams();
    return {
      queryKey: EMPLOYEES_KEYS.list(id, params),
      queryFn: async () => mockEmployees(params),
      enabled: !!this.organization(),
      placeholderData: keepPreviousData,
    };
  });

  readonly employees = computed(() => this.employeesQuery.data()?.data ?? []);
  readonly totalEmployees = computed(
    () => this.employeesQuery.data()?.meta.filterCount ?? 0
  );

  setSearch(search: string) {
    this.search.set(search);
    this.resetPage();
  }

  setIncludeFormer(includeFormer: boolean) {
    this.includeFormer.set(includeFormer);
    this.resetPage();
  }

  setTableState(state: TableState) {
    this.tableState.set(state);
  }

  openEditDialog(
    organization: OrganizationDto
  ): Observable<CreateOrganizationDto> {
    return this.dialogService
      .open<
        CreateOrganizationDto | null,
        OrganizationDialogData
      >(OrganizationDialog, { injector: this.injector, data: { organization } })
      .closed.pipe(truthy());
  }

  openAddEmployeeDialog(): Observable<AddEmployeeDto> {
    return this.dialogService
      .open<AddEmployeeDto | null, EmploymentDialogData>(AddEmployeeDialog, {
        injector: this.injector,
        data: { myRole: this.organization()?.myRole ?? 'EMPLOYEE' },
      })
      .closed.pipe(truthy());
  }

  openEditEmploymentDialog(
    employee: EmployeeDto
  ): Observable<UpdateEmploymentDto> {
    return this.dialogService
      .open<UpdateEmploymentDto | null, EditEmploymentDialogData>(
        EditEmploymentDialog,
        {
          injector: this.injector,
          data: {
            myRole: this.organization()?.myRole ?? 'EMPLOYEE',
            employee,
          },
        }
      )
      .closed.pipe(truthy());
  }

  /**
   * Asks to confirm an action, e.g. `archiveConfirmation` with its `title` and
   * `message`; emits once confirmed.
   */
  confirm(
    key: string,
    params: Record<string, unknown> = {}
  ): Observable<boolean> {
    const organization = this.organization();
    return this.confirmationService
      .open({
        title: `persons.organizationDetails.${key}.title`,
        message: `persons.organizationDetails.${key}.message`,
        params: { organization: organization?.name, ...params },
      })
      .pipe(truthy());
  }

  private resetPage() {
    this.tableState.update(state => ({ ...state, pageIndex: 1 }));
  }
}
