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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CollectionDto } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Icon } from '@eam-js/components/icon';
import { PageEvent, Paginator } from '@eam-js/components/paginator';
import { WINDOW } from '@eam-js/core/common';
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
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    Icon,
    Paginator,
    PersonAvatarLazy,
    ProjectTeam,
    ProjectStatusTag,
    ProjectTypeTag,
    ProjectListItem,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview.table'">
      <div class="mb-2 overflow-auto" role="table">
        <div role="rowgroup">
          <div
            class="grid min-w-300 grid-cols-[110px_minmax(320px,1fr)_110px_300px_300px_300px] items-center gap-x-4 border-b p-2"
            role="row"
          >
            <div class="eamx-text-muted-xs text-center" role="columnheader">
              {{ t('status') }}
            </div>
            <div class="eamx-text-muted-xs" role="columnheader">
              {{ t('title') }}
            </div>
            <div class="eamx-text-muted-xs text-center" role="columnheader">
              {{ t('type') }}
            </div>
            <div class="eamx-text-muted-xs" role="columnheader">
              {{ t('manager') }}
            </div>
            <div class="eamx-text-muted-xs" role="columnheader">
              {{ t('team') }}
            </div>
            <div class="eamx-text-muted-xs text-right" role="columnheader">
              {{ t('actions') }}
            </div>
          </div>
        </div>

        <div role="rowgroup">
          @for (project of projects().data; track project.slug) {
            <div
              class="project-grid-row grid min-w-300 grid-cols-[110px_minmax(320px,1fr)_110px_300px_300px_300px] items-center gap-x-4 border-b p-2"
              role="row"
              [projectListItem]="project"
            >
              <div class="text-center" role="cell">
                <project-status-tag [state]="project.state" />
              </div>

              <div role="cell">
                <a
                  class="eamx-text-sm eamx-text-bold"
                  [routerLink]="project.slug"
                >
                  {{ project.title }}
                </a>
                <small class="eamx-text-muted-xs flex gap-1">
                  {{ t('createdOn') }}
                  <eamx-date-time [date]="project.created" />
                </small>
              </div>

              <div class="text-center" role="cell">
                <project-type-tag [type]="project.type" />
              </div>

              <div role="cell">
                @if (project.manager) {
                  <person-avatar-lazy
                    showInfo="true"
                    [personId]="project.manager"
                  />
                }
              </div>

              <div role="cell">
                <project-team [projectSlug]="project.slug" />
              </div>

              <div role="cell">
                <div class="flex justify-end gap-2">
                  <a eamx-button variant="outline" [routerLink]="project.slug">
                    <eamx-icon>pageview</eamx-icon>
                    {{ t('view') }}
                  </a>
                  <button eamx-button (click)="onDeleteProject(project)">
                    <eamx-icon>delete</eamx-icon>
                    {{ t('delete') }}
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <eamx-paginator
        #paginator
        align="end"
        [currentPage]="pageIndex()"
        [pageSize]="pageSize()"
        [showFirstLastButtons]="true"
        [showPageInfo]="true"
        [showPageNumbers]="true"
        [showPageSizeSelector]="true"
        [totalItems]="total()"
        (page)="onPage($event)"
      />
    </ng-container>
  `,
  styles: [
    `
      .project-grid-row.active {
        background-color: var(--mat-sys-primary-container);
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
  private readonly paginator = viewChild.required<Paginator>('paginator');
  private readonly items = viewChildren(ProjectListItem);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.injector
  ).withWrap();
  protected readonly selectedItem = signal<ProjectDto | null>(null);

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
