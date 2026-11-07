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
import { Icon } from '@vuestra/components/icon';
import { PageEvent, Paginator } from '@vuestra/components/paginator';
import { WINDOW } from '@vuestra/core/common';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { ProjectDto } from '@vuestra/projects/api';
import { ProjectStatusTag, ProjectTypeTag } from '@vuestra/projects/ui';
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
            <div
              class="text-muted-foreground text-center text-xs"
              role="columnheader"
            >
              {{ t('status') }}
            </div>
            <div class="text-muted-foreground text-xs" role="columnheader">
              {{ t('title') }}
            </div>
            <div
              class="text-muted-foreground text-center text-xs"
              role="columnheader"
            >
              {{ t('type') }}
            </div>
            <div class="text-muted-foreground text-xs" role="columnheader">
              {{ t('manager') }}
            </div>
            <div class="text-muted-foreground text-xs" role="columnheader">
              {{ t('team') }}
            </div>
            <div
              class="text-muted-foreground text-right text-xs"
              role="columnheader"
            >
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
                <a class="text-sm font-bold" [routerLink]="project.slug">
                  {{ project.title }}
                </a>
                <small class="text-muted-foreground flex gap-1 text-xs">
                  {{ t('createdOn') }}
                  <vx-date-time [date]="project.created" />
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
                  <a variant="outline" vx-button [routerLink]="project.slug">
                    <vx-icon>pageview</vx-icon>
                    {{ t('view') }}
                  </a>
                  <button vx-button (click)="onDeleteProject(project)">
                    <vx-icon>delete</vx-icon>
                    {{ t('delete') }}
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <vx-paginator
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
        background-color: var(--secondary);
        box-shadow: inset 0 0 0 1px
          color-mix(in oklab, var(--primary) 35%, transparent);
      }
    `,
  ],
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
