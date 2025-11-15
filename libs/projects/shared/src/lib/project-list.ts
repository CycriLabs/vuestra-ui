import { ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import {
  afterNextRender,
  ChangeDetectionStrategy,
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
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { WINDOW } from '@eam-js/core/common';
import { CollectionDto } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy } from '@eam-js/persons/shared';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusTag, ProjectTypeTag } from '@eam-js/projects/ui';
import { fromEvent } from 'rxjs';
import { ProjectListItem } from './project-list-item';
import { ProjectTeam } from './project-team';

export const LEFT_ARROW = 37;
export const RIGHT_ARROW = 39;

@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    MatButton,
    MatIcon,
    MatPaginator,
    MatTableModule,
    TranslocoDirective,
    DateTimeDisplayComponent,
    PersonAvatarLazy,
    ProjectTeam,
    ProjectStatusTag,
    ProjectTypeTag,
    ProjectListItem,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview.table'">
      <table class="project-table" mat-table [dataSource]="projects().data">
        <ng-container matColumnDef="status">
          <th *matHeaderCellDef mat-header-cell>{{ t('status') }}</th>

          <td *matCellDef="let element" mat-cell>
            <project-status-tag [state]="element.state" />
          </td>
        </ng-container>

        <ng-container matColumnDef="title">
          <th *matHeaderCellDef mat-header-cell>{{ t('title') }}</th>

          <td *matCellDef="let element" mat-cell>
            <a class="text-medium-strong" [routerLink]="element.slug">
              {{ element.title }}
            </a>
            <small class="d-flex gap-1 text-muted text-small">
              {{ t('createdOn') }}
              <eamx-date-time [date]="element.created" />
            </small>
          </td>
        </ng-container>

        <ng-container matColumnDef="type">
          <th *matHeaderCellDef mat-header-cell>{{ t('type') }}</th>

          <td *matCellDef="let element" mat-cell>
            <project-type-tag [type]="element.type" />
          </td>
        </ng-container>

        <ng-container matColumnDef="manager">
          <th *matHeaderCellDef mat-header-cell>{{ t('manager') }}</th>

          <td *matCellDef="let element" mat-cell>
            <person-avatar-lazy showInfo="true" [personId]="element.manager" />
          </td>
        </ng-container>

        <ng-container matColumnDef="team">
          <th *matHeaderCellDef mat-header-cell>{{ t('team') }}</th>

          <td *matCellDef="let element" mat-cell>
            <project-team [projectSlug]="element.slug" />
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th *matHeaderCellDef mat-header-cell>{{ t('actions') }}</th>

          <td *matCellDef="let element" mat-cell>
            <div class="d-flex justify-content-end gap-2">
              <a mat-stroked-button [routerLink]="element.slug">
                <mat-icon>pageview</mat-icon>
                {{ t('view') }}
              </a>
              <button mat-stroked-button (click)="onDeleteProject(element)">
                <mat-icon>delete</mat-icon>
                {{ t('delete') }}
              </button>
            </div>
          </td>
        </ng-container>

        <tr *matHeaderRowDef="displayedColumns" mat-header-row></tr>
        <tr
          *matRowDef="let row; columns: displayedColumns"
          mat-row
          [projectListItem]="row"
        ></tr>
      </table>
    </ng-container>

    <mat-paginator
      #paginator
      class="project-table-paginator"
      [length]="total()"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [pageSizeOptions]="[10, 25, 50]"
      [showFirstLastButtons]="true"
      (page)="onPage($event)"
    />
  `,
  styles: [
    `
      .project-table {
        background: var(--eamx-surface-background);

        .mat-column-status {
          width: 110px;
          text-align: center;
        }

        .mat-column-type {
          width: 110px;
          text-align: center;
        }

        .mat-column-manager {
          width: 300px;
        }

        .mat-column-team {
          width: 300px;
        }

        .mat-column-actions {
          text-align: right;
          width: 300px;
        }

        tr {
          &.active {
            background-color: var(--mat-sys-primary-container);
          }
        }
      }

      .project-table-paginator {
        background: var(--eamx-surface-background);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  readonly projects = input.required<CollectionDto<ProjectDto>>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();

  readonly delete = output<ProjectDto>();
  readonly pageChange = output<PageEvent>();

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly window = inject(WINDOW);
  private readonly injector = inject(Injector);
  private readonly paginator = viewChild.required<MatPaginator>('paginator');
  private readonly items = viewChildren(ProjectListItem);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.injector
  ).withWrap();
  protected readonly selectedItem = signal<ProjectDto | null>(null);

  protected readonly displayedColumns = [
    'status',
    'title',
    'type',
    'manager',
    'team',
    'actions',
  ];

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
        if (event.key === 'Enter') {
          this.navigateToTheActiveItem();
        } else {
          this.keyManager.onKeydown(event);
        }

        if (!event.defaultPrevented) {
          const keyCode = event.keyCode;
          switch (keyCode) {
            case RIGHT_ARROW:
              this.paginator().nextPage();
              break;
            case LEFT_ARROW:
              this.paginator().previousPage();
              break;
            default: {
              return;
            }
          }
          event.preventDefault();
        }
      });
  }

  onPage(event: PageEvent) {
    this.pageChange.emit(event);
  }

  onDeleteProject(project: ProjectDto) {
    this.delete.emit(project);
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
