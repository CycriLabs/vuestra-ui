import { Component, inject, input, output } from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Avatar } from '@vuestra/components/avatar';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import {
  CellDef,
  DataTable,
  TableColumn,
  TableState,
  templateColumn,
} from '@vuestra/components/table';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { ProjectDto, ProjectTypeMapping } from '@vuestra/projects/api';
import { DueDate, ProjectStatusTag } from '@vuestra/projects/ui';
import { ProjectTeam } from './project-team';

const I18N = 'projects.secOverview.table';

const COLUMNS: TableColumn<ProjectDto>[] = [
  templateColumn('project', `${I18N}.project`),
  templateColumn('type', `${I18N}.type`),
  templateColumn('status', `${I18N}.status`),
  templateColumn('manager', `${I18N}.manager`),
  templateColumn('team', `${I18N}.team`),
  templateColumn('due', `${I18N}.due`),
  templateColumn('actions', '', { align: 'end', width: '3rem' }),
];

/** Up to two initials of a project title, e.g. "MW" for "Mobile Web". */
export function projectInitials(title: string): string {
  return title
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toLocaleUpperCase())
    .join('');
}

/**
 * A page of projects with a paginator. The arrow keys move the active row
 * (left/right change the page), Enter opens the project.
 */
@Component({
  selector: 'project-table',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    Avatar,
    Button,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    Icon,
    MenuImports,
    PersonAvatarLazy,
    DueDate,
    ProjectStatusTag,
    ProjectTeam,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'projects.secOverview.table'"
      navigable
      [columns]="columns"
      [data]="projects()"
      [loading]="loading()"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [rowId]="rowId"
      [totalItems]="total()"
      (rowActivate)="onOpen($event)"
      (stateChange)="pageChange.emit($event)"
    >
      <ng-template let-project vxCellDef="project">
        <div class="flex min-w-60 items-center gap-3">
          <vx-avatar
            aria-hidden="true"
            class="text-muted-foreground text-xs font-semibold"
            [label]="initials(project.title)"
          />
          <div class="flex min-w-0 flex-col">
            <a
              class="text-foreground truncate font-semibold hover:underline"
              [routerLink]="project.slug"
            >
              {{ project.title }}
            </a>
            <span class="text-muted-foreground flex gap-1 text-xs">
              {{ t('created') }}
              <vx-date-time
                class="inline"
                [date]="project.created"
                [options]="dateOptions"
              />
            </span>
          </div>
        </div>
      </ng-template>

      <ng-template let-project vxCellDef="type">
        <span class="whitespace-nowrap">
          {{ typeLabel(project) | transloco }}
        </span>
      </ng-template>

      <ng-template let-project vxCellDef="status">
        <project-status-tag [state]="project.state" />
      </ng-template>

      <ng-template let-project vxCellDef="manager">
        @if (project.manager) {
          <person-avatar-lazy showInfo [personId]="project.manager" />
        } @else {
          <span class="text-muted-foreground">{{ t('notSet') }}</span>
        }
      </ng-template>

      <ng-template let-project vxCellDef="team">
        <project-team [projectSlug]="project.slug" />
      </ng-template>

      <ng-template let-project vxCellDef="due">
        <due-date
          [date]="project.dueDate"
          [done]="project.state !== 'ACTIVE'"
        />
      </ng-template>

      <ng-template let-project vxCellDef="actions">
        @if (canEdit(project)) {
          <button
            size="icon-s"
            variant="none"
            vx-button
            [attr.aria-label]="t('moreActions', { project: project.title })"
            [vxMenuTrigger]="menu"
          >
            <vx-icon size="s">more_horiz</vx-icon>
          </button>
          <vx-menu #menu="ngMenu">
            <ng-template ngMenuContent>
              <button value="edit" vxMenuItem (click)="edit.emit(project)">
                <vx-icon size="s">edit</vx-icon>
                <span>{{ t('edit') }}</span>
              </button>
              @if (canManage(project)) {
                <button
                  value="delete"
                  variant="destructive"
                  vxMenuItem
                  (click)="delete.emit(project)"
                >
                  <vx-icon size="s">delete</vx-icon>
                  <span>{{ t('delete') }}</span>
                </button>
              }
            </ng-template>
          </vx-menu>
        }
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'flex flex-col' },
})
export class ProjectTable {
  readonly projects = input.required<readonly ProjectDto[]>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  /** 1-based. */
  readonly pageIndex = input.required<number>();
  readonly loading = input(false);

  readonly edit = output<ProjectDto>();
  readonly delete = output<ProjectDto>();
  readonly pageChange = output<TableState>();

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected readonly columns = COLUMNS;
  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };
  protected readonly rowId = (project: ProjectDto) => project.slug;

  protected canEdit(project: ProjectDto): boolean {
    return includesPermission(project.myPermission, 'WRITE');
  }

  protected canManage(project: ProjectDto): boolean {
    return includesPermission(project.myPermission, 'MANAGE');
  }

  protected initials(title: string): string {
    return projectInitials(title);
  }

  protected typeLabel(project: ProjectDto): string {
    return ProjectTypeMapping[project.type] ?? project.type;
  }

  protected onOpen(project: ProjectDto) {
    this.router.navigate([project.slug], { relativeTo: this.activatedRoute });
  }
}
