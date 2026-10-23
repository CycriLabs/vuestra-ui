import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { MenuImports } from '@eam-js/components/menu';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { Switch } from '@eam-js/components/switch';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@eam-js/components/table';
import { Tag, TagVariant } from '@eam-js/components/tag';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import {
  EmployeeDto,
  LoginStatus,
  LoginStatusMapping,
  OrganizationRole,
  OrganizationRoleMapping,
} from '@eam-js/persons/api';
import { parseEmploymentDate } from '../dialogs/employee-dialog/employment-model';
import { OrganizationDetailsStore } from './organization-details-store';

const I18N = 'persons.organizationDetails';

const ROLE_VARIANTS: Record<OrganizationRole, TagVariant> = {
  OWNER: 'primary',
  ADMIN: 'info',
  EMPLOYEE: 'default',
};

const LOGIN_STATUS_VARIANTS: Record<LoginStatus, TagVariant> = {
  CONNECTED: 'success',
  NOT_CONNECTED: 'warning',
  NO_EMAIL: 'default',
};

/**
 * An organization with its employees. Admins and owners edit the organization
 * and manage the employees, owners archive and restore it.
 */
@Component({
  selector: 'organization-details',
  imports: [
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    EmptyState,
    HeadingActionsPortalComponent,
    Icon,
    Input,
    MenuImports,
    SkeletonComponent,
    Switch,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.organizationDetails'">
      @if (organizationQuery.isPending()) {
        <vx-card class="gap-3 py-4">
          <vx-card-header class="gap-1 px-4">
            <vx-skeleton height="24px" width="240px" />
            <vx-skeleton height="14px" width="180px" />
          </vx-card-header>
        </vx-card>
      } @else if (store.notFound()) {
        <vx-empty-state
          icon="domain_disabled"
          [text]="t('notFoundText')"
          [title]="t('notFoundTitle')"
        />
      } @else if (organizationQuery.isError()) {
        <vx-api-error-box [query]="organizationQuery" />
      } @else if (organization(); as organization) {
        <vx-heading-actions-portal id="persons-shell-actions__portal">
          @if (store.canManage()) {
            <button
              variant="outline"
              vx-button
              [disabled]="store.saving()"
              (click)="onEdit()"
            >
              <vx-icon>edit</vx-icon> {{ t('edit') }}
            </button>
          }
          @if (store.isOwner()) {
            @if (organization.status === 'ACTIVE') {
              <button
                variant="outline"
                vx-button
                [disabled]="store.saving()"
                (click)="onArchive()"
              >
                <vx-icon>archive</vx-icon> {{ t('archive') }}
              </button>
            } @else {
              <button
                variant="outline"
                vx-button
                [disabled]="store.saving()"
                (click)="onRestore()"
              >
                <vx-icon>unarchive</vx-icon> {{ t('restore') }}
              </button>
            }
          }
          <button
            vx-button
            [attr.aria-label]="t('refresh')"
            [disabled]="organizationQuery.isFetching()"
            (click)="refresh()"
          >
            <vx-icon>refresh</vx-icon>
          </button>
        </vx-heading-actions-portal>

        <div class="flex flex-col gap-4">
          <vx-card class="gap-3 py-4">
            <vx-card-header class="gap-1 px-4">
              <vx-card-title class="text-xl">
                {{ organization.name }}
              </vx-card-title>
              <vx-card-subtitle>{{
                address() || t('noAddress')
              }}</vx-card-subtitle>
            </vx-card-header>
            <vx-card-content class="flex flex-wrap items-center gap-2 px-4">
              <vx-tag [variant]="roleVariant(organization.myRole)">
                {{ roleLabel(organization.myRole) | transloco }}
              </vx-tag>
              @if (organization.status === 'ARCHIVED') {
                <vx-tag variant="warning">{{ t('archived') }}</vx-tag>
              }
              @if (organization.email; as email) {
                <a
                  class="vx-text-sm text-primary ml-2 flex items-center gap-1 hover:underline"
                  [href]="'mailto:' + email"
                >
                  <vx-icon class="text-base">mail</vx-icon> {{ email }}
                </a>
              }
            </vx-card-content>
          </vx-card>

          <vx-card
            class="gap-4 py-4"
            role="region"
            [attr.aria-label]="t('employees')"
          >
            <vx-card-header class="gap-3 px-4">
              <vx-card-title>{{ t('employees') }}</vx-card-title>
              @if (store.canManage()) {
                <button
                  size="sm"
                  vx-button
                  [disabled]="store.saving()"
                  (click)="onAddEmployee()"
                >
                  <vx-icon>person_add</vx-icon> {{ t('addEmployee') }}
                </button>
              }
            </vx-card-header>
            <vx-card-content
              class="flex flex-wrap items-center justify-between gap-3 px-4"
            >
              <input
                class="max-w-xs"
                id="organization-employees-search"
                type="search"
                vxInput
                [attr.aria-label]="t('search')"
                [placeholder]="t('search')"
                [value]="store.search()"
                (input)="onSearch($event)"
              />
              <div class="flex items-center gap-2">
                <label class="vx-text-sm" for="organization-employees-former">
                  {{ t('showFormer') }}
                </label>
                <vx-switch
                  id="organization-employees-former"
                  [checked]="store.includeFormer()"
                  (checkedChange)="store.setIncludeFormer($event)"
                />
              </div>
            </vx-card-content>

            @if (employeesQuery.isError()) {
              <vx-card-content class="px-4">
                <vx-api-error-box [query]="employeesQuery" />
              </vx-card-content>
            } @else {
              <vx-data-table
                [columns]="columns()"
                [data]="store.employees()"
                [emptyLabel]="I18N + '.noEmployees'"
                [loading]="employeesQuery.isFetching()"
                [loadingLabel]="I18N + '.loading'"
                [pageIndex]="store.tableState().pageIndex"
                [pageSize]="store.tableState().pageSize"
                [rowId]="rowId"
                [totalItems]="store.totalEmployees()"
                (stateChange)="store.setTableState($event)"
              >
                <ng-template let-employee vxCellDef="name">
                  <span class="font-medium">{{ name(employee) }}</span>
                </ng-template>

                <ng-template let-employee vxCellDef="role">
                  <vx-tag [variant]="roleVariant(employee.role)">
                    {{ roleLabel(employee.role) | transloco }}
                  </vx-tag>
                </ng-template>

                <ng-template let-employee vxCellDef="period">
                  <span class="whitespace-nowrap tabular-nums">
                    {{ period(employee) }}
                  </span>
                </ng-template>

                <ng-template let-employee vxCellDef="loginStatus">
                  <vx-tag [variant]="loginStatusVariant(employee.loginStatus)">
                    {{ loginStatusLabel(employee.loginStatus) | transloco }}
                  </vx-tag>
                </ng-template>

                <ng-template let-employee vxCellDef="actions">
                  <button
                    variant="none"
                    vx-button
                    [attr.aria-label]="
                      t('employeeActions', { name: name(employee) })
                    "
                    [vxMenuTrigger]="employeeMenu"
                  >
                    <vx-icon>more_horiz</vx-icon>
                  </button>
                  <vx-menu #employeeMenu="ngMenu">
                    <ng-template ngMenuContent>
                      <button
                        value="edit"
                        vxMenuItem
                        (click)="onEditEmployment(employee)"
                      >
                        <vx-icon>edit</vx-icon>
                        <span>{{ t('editEmployment') }}</span>
                      </button>
                      <button
                        value="remove"
                        vxMenuItem
                        (click)="onRemoveEmployee(employee)"
                      >
                        <vx-icon>person_remove</vx-icon>
                        <span>{{ t('removeEmployee') }}</span>
                      </button>
                    </ng-template>
                  </vx-menu>
                </ng-template>
              </vx-data-table>
            }
          </vx-card>

          <vx-card
            class="gap-2 py-4"
            role="region"
            [attr.aria-label]="t('more')"
          >
            <vx-card-content class="px-4">
              <vx-empty-state
                icon="floor"
                size="small"
                [text]="t('moreText')"
                [title]="t('more')"
              />
            </vx-card-content>
          </vx-card>
        </div>
      }
    </ng-container>
  `,
  providers: [OrganizationDetailsStore],
})
export class OrganizationDetails {
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(OrganizationDetailsStore);

  protected readonly I18N = I18N;
  protected readonly organizationQuery = this.store.organizationQuery;
  protected readonly employeesQuery = this.store.employeesQuery;
  protected readonly organization = this.store.organization;

  protected readonly address = computed(() => {
    const address = this.organization()?.address;
    if (!address) {
      return '';
    }
    const street = [address.street, address.houseNumber]
      .filter(Boolean)
      .join(' ');
    const city = [address.zipCode, address.city].filter(Boolean).join(' ');
    return [street, city, address.region, address.country]
      .filter(Boolean)
      .join(', ');
  });

  protected readonly columns = computed<TableColumn<EmployeeDto>[]>(() => [
    templateColumn<EmployeeDto>('name', `${I18N}.name`),
    textColumn<EmployeeDto, 'email'>('email', `${I18N}.email`, {
      sortable: false,
      format: value => (value as string | null) ?? '–',
    }),
    textColumn<EmployeeDto, 'jobTitle'>('jobTitle', `${I18N}.jobTitle`, {
      sortable: false,
      format: value => (value as string | null) ?? '–',
    }),
    templateColumn<EmployeeDto>('role', `${I18N}.role`),
    templateColumn<EmployeeDto>('period', `${I18N}.period`),
    templateColumn<EmployeeDto>('loginStatus', `${I18N}.loginStatus`),
    ...(this.store.canManage()
      ? [
          templateColumn<EmployeeDto>('actions', `${I18N}.actions`, {
            align: 'end',
            width: '4rem',
          }),
        ]
      : []),
  ]);

  protected readonly rowId = (employee: EmployeeDto) => employee.employmentId;

  protected name(employee: EmployeeDto): string {
    return [employee.firstName, employee.lastName].filter(Boolean).join(' ');
  }

  /** E.g. "Jan 1, 2026 – Dec 31, 2026", "since Jan 1, 2026" or "–". */
  protected period(employee: EmployeeDto): string {
    const start = this.date(employee.startDate);
    const end = this.date(employee.endDate);
    if (start && end) {
      return `${start} – ${end}`;
    }
    if (start) {
      return this.transloco.translate(`${I18N}.since`, { date: start });
    }
    if (end) {
      return this.transloco.translate(`${I18N}.until`, { date: end });
    }
    return '–';
  }

  protected roleLabel(role: OrganizationRole): string {
    return OrganizationRoleMapping[role];
  }

  protected roleVariant(role: OrganizationRole): TagVariant {
    return ROLE_VARIANTS[role];
  }

  protected loginStatusLabel(status: LoginStatus): string {
    return LoginStatusMapping[status];
  }

  protected loginStatusVariant(status: LoginStatus): TagVariant {
    return LOGIN_STATUS_VARIANTS[status];
  }

  onSearch(event: Event) {
    this.store.setSearch((event.target as HTMLInputElement).value);
  }

  onEdit() {
    const organization = this.organization();
    if (organization) {
      this.store
        .openEditDialog(organization)
        .subscribe(changes => this.store.updateMutation.mutate(changes));
    }
  }

  onArchive() {
    this.store
      .confirm('archiveConfirmation')
      .subscribe(() => this.store.archiveMutation.mutate());
  }

  onRestore() {
    this.store
      .confirm('restoreConfirmation')
      .subscribe(() => this.store.restoreMutation.mutate());
  }

  onAddEmployee() {
    this.store
      .openAddEmployeeDialog()
      .subscribe(employee => this.store.addEmployeeMutation.mutate(employee));
  }

  onEditEmployment(employee: EmployeeDto) {
    this.store.openEditEmploymentDialog(employee).subscribe(employment =>
      this.store.updateEmploymentMutation.mutate({
        employmentId: employee.employmentId,
        employment,
      })
    );
  }

  onRemoveEmployee(employee: EmployeeDto) {
    this.store
      .confirm('removeEmployeeConfirmation', { name: this.name(employee) })
      .subscribe(() =>
        this.store.removeEmployeeMutation.mutate(employee.employmentId)
      );
  }

  refresh() {
    this.store.reload();
  }

  private date(value?: string | null): string {
    const date = parseEmploymentDate(value);
    return date
      ? this.localeService.localizeDate(date, undefined, {
          dateStyle: 'medium',
        })
      : '';
  }
}
