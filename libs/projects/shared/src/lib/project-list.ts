import { ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  effect,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CollectionDto } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { PageEvent, Paginator } from '@vuestra/components/paginator';
import { TableImports } from '@vuestra/components/table';
import { WINDOW } from '@vuestra/core/common';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { ProjectDto, ProjectTypeMapping } from '@vuestra/projects/api';
import { DueDate, ProjectStatusTag } from '@vuestra/projects/ui';
import { fromEvent } from 'rxjs';
import { PersonAvatarById } from './person-avatar-by-id';
import { ProjectListItem } from './project-list-item';

export const LEFT_ARROW = 37;
export const RIGHT_ARROW = 39;

const COLUMNS = ['project', 'type', 'status', 'manager', 'due', 'actions'];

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
 * Table of projects with a footer to page through them. The arrow keys move
 * the selection (left/right change the page), Enter opens the project.
 */
@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    Button,
    DateTimeDisplayComponent,
    Icon,
    MenuImports,
    Paginator,
    TableImports,
    DueDate,
    PersonAvatarById,
    ProjectStatusTag,
    ProjectListItem,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview.table'">
      <div class="overflow-auto">
        <table cdk-table [dataSource]="projects().data" [trackBy]="trackBySlug">
          <ng-container cdkColumnDef="project">
            <th *cdkHeaderCellDef cdk-header-cell>{{ t('project') }}</th>
            <td *cdkCellDef="let project" cdk-cell>
              <div class="flex min-w-60 items-center gap-3">
                <span
                  aria-hidden="true"
                  class="bg-muted text-muted-foreground flex size-[30px] shrink-0 items-center justify-center rounded-md text-xs font-semibold"
                >
                  {{ initials(project.title) }}
                </span>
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
            </td>
          </ng-container>

          <ng-container cdkColumnDef="type">
            <th *cdkHeaderCellDef cdk-header-cell>{{ t('type') }}</th>
            <td *cdkCellDef="let project" cdk-cell class="whitespace-nowrap">
              {{ typeLabel(project) | transloco }}
            </td>
          </ng-container>

          <ng-container cdkColumnDef="status">
            <th *cdkHeaderCellDef cdk-header-cell>{{ t('status') }}</th>
            <td *cdkCellDef="let project" cdk-cell>
              <project-status-tag [state]="project.state" />
            </td>
          </ng-container>

          <ng-container cdkColumnDef="manager">
            <th *cdkHeaderCellDef cdk-header-cell>{{ t('manager') }}</th>
            <td *cdkCellDef="let project" cdk-cell>
              @if (project.manager) {
                <person-avatar-by-id showName [personId]="project.manager" />
              } @else {
                <span class="text-muted-foreground">{{ t('notSet') }}</span>
              }
            </td>
          </ng-container>

          <ng-container cdkColumnDef="due">
            <th *cdkHeaderCellDef cdk-header-cell>{{ t('due') }}</th>
            <td *cdkCellDef="let project" cdk-cell>
              <due-date
                [date]="project.dueDate"
                [done]="project.state !== 'ACTIVE'"
              />
            </td>
          </ng-container>

          <ng-container cdkColumnDef="actions">
            <th *cdkHeaderCellDef cdk-header-cell class="w-12">
              <span class="sr-only">{{ t('actions') }}</span>
            </th>
            <td *cdkCellDef="let project" cdk-cell class="w-12 text-end">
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
                  <button
                    value="delete"
                    variant="destructive"
                    vxMenuItem
                    (click)="delete.emit(project)"
                  >
                    <vx-icon size="s">delete</vx-icon>
                    <span>{{ t('delete') }}</span>
                  </button>
                </ng-template>
              </vx-menu>
            </td>
          </ng-container>

          <tr *cdkHeaderRowDef="columns" cdk-header-row></tr>
          <tr
            *cdkRowDef="let project; columns: columns"
            cdk-row
            [projectListItem]="project"
          ></tr>
        </table>
      </div>

      <vx-paginator
        #paginator
        align="end"
        class="border-t px-3 py-2"
        showPageSizeSelector
        [currentPage]="pageIndex()"
        [pageSize]="pageSize()"
        [pageSizeOptions]="pageSizeOptions"
        [totalItems]="total()"
        (page)="onPage($event)"
      />
    </ng-container>
  `,
  host: { class: 'flex flex-col' },
})
export class ProjectList {
  readonly projects = input.required<CollectionDto<ProjectDto>>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();

  readonly edit = output<ProjectDto>();
  readonly delete = output<ProjectDto>();
  readonly pageChange = output<PageEvent>();

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly window = inject(WINDOW);
  private readonly injector = inject(Injector);
  private readonly paginator = viewChild.required<Paginator>('paginator');
  private readonly items = viewChildren(ProjectListItem);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.injector
  ).withWrap();
  protected readonly selectedItem = signal<ProjectDto | null>(null);

  protected readonly columns = COLUMNS;
  protected readonly pageSizeOptions = [10, 25, 50, 100];
  protected readonly dateOptions: DateFormatOptions = { dateStyle: 'medium' };
  protected readonly trackBySlug = (_index: number, project: ProjectDto) =>
    project.slug;

  constructor() {
    effect(() => {
      this.items();
      afterNextRender(
        {
          write: () => this.keyManager.setFirstItemActive(),
        },
        { injector: this.injector }
      );
    });

    this.keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      this.selectedItem.set(this.keyManager.activeItem?.item() ?? null);
      this.keyManager.activeItem?.scrollIntoView();
    });

    fromEvent<KeyboardEvent>(this.window, 'keydown')
      .pipe(takeUntilDestroyed())
      .subscribe(event => {
        // buttons and links (e.g. the row menu) handle their own keys
        const target = event.target as HTMLElement | null;
        if (target?.closest?.('button, a, [role=menu]')) {
          return;
        }

        if (event.key === 'Enter') {
          this.navigateToTheActiveItem();
        } else {
          this.keyManager.onKeydown(event);
        }

        // left and right move the caret while typing in the search
        if (!event.defaultPrevented && !isTypingInForm(event)) {
          const keyCode = event.keyCode;
          switch (keyCode) {
            case RIGHT_ARROW:
              this.paginator().goToNextPage();
              break;
            case LEFT_ARROW:
              this.paginator().goToPreviousPage();
              break;
            default: {
              return;
            }
          }
          event.preventDefault();
        }
      });
  }

  protected initials(title: string): string {
    return projectInitials(title);
  }

  protected typeLabel(project: ProjectDto): string {
    return ProjectTypeMapping[project.type] ?? project.type;
  }

  onPage(event: PageEvent) {
    this.pageChange.emit(event);
  }

  private navigateToTheActiveItem() {
    const activeItem = this.keyManager.activeItem?.item();
    if (!activeItem) {
      return;
    }

    this.router.navigate([activeItem.slug], {
      relativeTo: this.activatedRoute,
    });
  }
}
