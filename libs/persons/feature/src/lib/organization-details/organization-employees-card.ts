import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  EmployeeDto,
  LoginStatusMapping,
  OrganizationRoleMapping,
} from '@vuestra/persons/api';
import { parseEmploymentDate } from '../dialogs/employee-dialog/employment-model';
import { LOGIN_STATUS_VARIANTS, ROLE_VARIANTS } from './employee-tags';
import { OrganizationDetailsStore } from './organization-details-store';
import { OrganizationTeamsStore } from './organization-teams-store';

const I18N = 'persons.organizationDetails';

/**
 * The employees of the organization with their teams, searchable and
 * filterable by team. Admins and owners add employees, edit their employment
 * and remove them.
 */
@Component({
  selector: 'organization-employees',
  imports: [
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    Icon,
    Input,
    MenuImports,
    Select,
    Switch,
    Tag,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.organizationDetails'"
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
        <div class="flex flex-wrap items-center gap-3">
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
          @if (teams.teams().length) {
            <vx-select
              bindLabel="name"
              bindValue="id"
              class="w-56"
              id="organization-employees-team"
              [ariaLabel]="t('teamFilter')"
              [items]="teams.teams()"
              [placeholder]="t('allTeams')"
              [value]="store.teamId()"
              (valueChange)="store.setTeamId($any($event))"
            />
          }
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm" for="organization-employees-former">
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
            @let role = roleTag(employee);
            <vx-tag [variant]="role.variant">
              {{ role.label | transloco }}
            </vx-tag>
          </ng-template>

          <ng-template let-employee vxCellDef="teams">
            <span class="flex flex-wrap gap-1">
              @for (team of employee.teams ?? []; track team.id) {
                <vx-tag variant="secondary">{{ team.name }}</vx-tag>
              } @empty {
                –
              }
            </span>
          </ng-template>

          <ng-template let-employee vxCellDef="period">
            <span class="whitespace-nowrap tabular-nums">
              {{ period(employee) }}
            </span>
          </ng-template>

          <ng-template let-employee vxCellDef="loginStatus">
            @let loginStatus = loginStatusTag(employee);
            <vx-tag [variant]="loginStatus.variant">
              {{ loginStatus.label | transloco }}
            </vx-tag>
          </ng-template>

          <ng-template let-employee vxCellDef="actions">
            <button
              variant="none"
              vx-button
              [attr.aria-label]="t('employeeActions', { name: name(employee) })"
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
  `,
})
export class OrganizationEmployeesCard {
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(OrganizationDetailsStore);
  protected readonly teams = inject(OrganizationTeamsStore);

  protected readonly I18N = I18N;
  protected readonly employeesQuery = this.store.employeesQuery;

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
    templateColumn<EmployeeDto>('teams', `${I18N}.teams`),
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

  protected roleTag({ role }: EmployeeDto) {
    return {
      label: OrganizationRoleMapping[role],
      variant: ROLE_VARIANTS[role],
    };
  }

  protected loginStatusTag({ loginStatus }: EmployeeDto) {
    return {
      label: LoginStatusMapping[loginStatus],
      variant: LOGIN_STATUS_VARIANTS[loginStatus],
    };
  }

  protected onSearch(event: Event) {
    this.store.setSearch((event.target as HTMLInputElement).value);
  }

  protected onAddEmployee() {
    this.store
      .openAddEmployeeDialog()
      .subscribe(employee => this.store.addEmployeeMutation.mutate(employee));
  }

  protected onEditEmployment(employee: EmployeeDto) {
    this.store.openEditEmploymentDialog(employee).subscribe(employment =>
      this.store.updateEmploymentMutation.mutate({
        employmentId: employee.employmentId,
        employment,
      })
    );
  }

  protected onRemoveEmployee(employee: EmployeeDto) {
    this.store
      .confirm('removeEmployeeConfirmation', { name: this.name(employee) })
      .subscribe(() =>
        this.store.removeEmployeeMutation.mutate(employee.employmentId)
      );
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
