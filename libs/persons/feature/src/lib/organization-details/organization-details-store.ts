import { computed, inject, Injectable, Injector, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { createPayload } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { TableState } from '@vuestra/components/table';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@vuestra/core/http';
import {
  AddEmployeeDto,
  CreateOrganizationDto,
  EmployeeDto,
  EmployeesRequestParamDto,
  OrganizationDto,
  UpdateEmploymentDto,
} from '@vuestra/persons/api';
import {
  EMPLOYEES_KEYS,
  EmployeesApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { debounceTime, lastValueFrom, map, Observable } from 'rxjs';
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

export const PATH_PARAM_ORGANIZATION_ID = 'organizationId';

const SEARCH_DEBOUNCE = 300;
const I18N = 'persons.organizationDetails';

@Injectable()
export class OrganizationDetailsStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly employeesService = inject(EmployeesApiService);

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
      queryFn: () => lastValueFrom(this.organizationsService.read(id)),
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
  /** Only the members of this team. */
  readonly teamId = signal<string | null>(null);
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
      teamId: this.teamId() ?? undefined,
      $top: pageSize,
      $skip: (pageIndex - 1) * pageSize,
    };
  });

  readonly employeesQuery = injectQuery(() => {
    const id = this.organizationId();
    const params = this.employeesParams();
    return {
      queryKey: EMPLOYEES_KEYS.list(id, params),
      queryFn: () => lastValueFrom(this.employeesService.list(id, params)),
      enabled: !!this.organization(),
      placeholderData: keepPreviousData,
    };
  });

  readonly employees = computed(() => this.employeesQuery.data()?.data ?? []);
  readonly totalEmployees = computed(
    () => this.employeesQuery.data()?.meta.filterCount ?? 0
  );

  readonly updateMutation = injectMutation(() => ({
    mutationFn: (organization: CreateOrganizationDto) =>
      lastValueFrom(
        this.organizationsService.update(
          this.organizationId(),
          createPayload(organization)
        )
      ),
    ...this.feedback('updated', 'update'),
  }));

  readonly archiveMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(this.organizationsService.archive(this.organizationId())),
    ...this.feedback('archived', 'archive'),
  }));

  readonly restoreMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(this.organizationsService.restore(this.organizationId())),
    ...this.feedback('restored', 'restore'),
  }));

  readonly addEmployeeMutation = injectMutation(() => ({
    mutationFn: (employee: AddEmployeeDto) =>
      lastValueFrom(
        this.employeesService.add(
          this.organizationId(),
          createPayload(employee)
        )
      ),
    ...this.feedback('employeeAdded', 'addEmployee'),
  }));

  readonly updateEmploymentMutation = injectMutation(() => ({
    mutationFn: ({
      employmentId,
      employment,
    }: {
      employmentId: string;
      employment: UpdateEmploymentDto;
    }) =>
      lastValueFrom(
        this.employeesService.update(
          this.organizationId(),
          employmentId,
          createPayload(employment)
        )
      ),
    ...this.feedback('employmentUpdated', 'updateEmployment'),
  }));

  readonly removeEmployeeMutation = injectMutation(() => ({
    mutationFn: (employmentId: string) =>
      lastValueFrom(
        this.employeesService.remove(this.organizationId(), employmentId),
        { defaultValue: undefined }
      ),
    ...this.feedback('employeeRemoved', 'removeEmployee'),
  }));

  /** Whether a change is being saved. */
  readonly saving = computed(
    () =>
      this.updateMutation.isPending() ||
      this.archiveMutation.isPending() ||
      this.restoreMutation.isPending() ||
      this.addEmployeeMutation.isPending() ||
      this.updateEmploymentMutation.isPending() ||
      this.removeEmployeeMutation.isPending()
  );

  /** Reads the organization and its employees again. */
  reload() {
    this.queryClient.invalidateQueries({
      queryKey: ORGANIZATIONS_KEYS.organization(this.organizationId()),
    });
    this.queryClient.invalidateQueries({
      queryKey: EMPLOYEES_KEYS.organization(this.organizationId()),
    });
  }

  setSearch(search: string) {
    this.search.set(search);
    this.resetPage();
  }

  setIncludeFormer(includeFormer: boolean) {
    this.includeFormer.set(includeFormer);
    this.resetPage();
  }

  setTeamId(teamId: string | null) {
    this.teamId.set(teamId);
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
        title: `${I18N}.${key}.title`,
        message: `${I18N}.${key}.message`,
        params: { organization: organization?.name, ...params },
      })
      .pipe(truthy());
  }

  /**
   * Toasts the outcome of a change, e.g. a missing role (403) or the last owner
   * (400), and reads the changed data again. The overview shows the employee
   * count and status, so the organizations are read again as well.
   */
  private feedback(success: string, failure: string) {
    return {
      onSuccess: () => {
        this.toastService.success({
          message: `${I18N}.notifications.${success}`,
          params: { organization: this.organization()?.name },
        });
        this.queryClient.invalidateQueries({
          queryKey: ORGANIZATIONS_KEYS.all(),
        });
        this.queryClient.invalidateQueries({
          queryKey: EMPLOYEES_KEYS.organization(this.organizationId()),
        });
      },
      onError: (error: ApiError) =>
        this.toastService.error({
          title: `${I18N}.errors.${failure}`,
          message: error.message,
        }),
    };
  }

  private resetPage() {
    this.tableState.update(state => ({ ...state, pageIndex: 1 }));
  }
}
