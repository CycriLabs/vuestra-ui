import { Component, computed, inject } from '@angular/core';
import { PermissionsService } from '@vuestra/access/data-access';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TableState } from '@vuestra/components/table';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ProjectDto } from '@vuestra/projects/api';
import { ProjectTable } from '@vuestra/projects/shared';
import { ProjectsOverviewStore } from './projects-overview-store';

@Component({
  selector: 'project-overview',
  imports: [
    HasPermission,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Card,
    EmptyState,
    FeatureShellSlotImports,
    FilterBar,
    Icon,
    SkeletonDirective,
    ProjectTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <ng-container *vxShellTitle>{{ t('projects') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <ng-container *vxShellActions>
        <button
          *vxHasPermission="'projects.create'"
          vx-button
          (click)="onCreateProject($event)"
        >
          <vx-icon>add</vx-icon> {{ t('newProject') }}
        </button>
      </ng-container>

      <vx-filter-bar class="mb-4" [label]="t('filters')" [state]="filters" />

      @if (projectsQuery.isLoading()) {
        <div
          *vxSkeleton="true; repeat: 4; className: 'mb-2'; height: '48px'"
        ></div>
      } @else if (projectsQuery.isError()) {
        <vx-api-error-box [query]="projectsQuery" />
      } @else if (projectsQuery.isSuccess()) {
        @if (projectsQuery.data().meta.totalCount === 0) {
          <vx-empty-state
            icon="work"
            [text]="t('noProjectsDescription')"
            [title]="t('noProjectsTitle')"
          >
            <div class="flex gap-2" slot="actions">
              <button
                *vxHasPermission="'projects.create'"
                vx-button
                (click)="onCreateProject($event)"
              >
                <vx-icon>add</vx-icon>
                {{ t('newProject') }}
              </button>
            </div>
          </vx-empty-state>
        } @else {
          <vx-card flush>
            <project-table
              [loading]="projectsQuery.isFetching()"
              [pageIndex]="pageIndex()"
              [pageSize]="pageSize()"
              [projects]="projectsQuery.data().data"
              [total]="totalCount()"
              (delete)="onDeleteProject($event)"
              (edit)="onEditProject($event)"
              (pageChange)="onPageChange($event)"
            />
          </vx-card>
        }
      }
    </ng-container>
  `,
  providers: [ProjectsOverviewStore],
  host: {
    '(document:keydown.c)': 'onCreateProject($event)',
  },
})
export class ProjectsOverview {
  private readonly store = inject(ProjectsOverviewStore);
  private readonly permissions = inject(PermissionsService);

  protected readonly projectsQuery = this.store.projectsQuery;
  readonly totalCount = computed(
    () => this.projectsQuery.data()?.meta.totalCount || 0
  );
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;

  protected readonly filters = this.store.filters;

  protected onPageChange({ pageIndex, pageSize }: TableState) {
    this.store.setPage({ pageIndex, pageSize, length: this.totalCount() });
  }

  onCreateProject($event: Event) {
    if (isTypingInForm($event) || !this.permissions.has('projects.create')) {
      return true;
    }

    this.store.openCreateProjectDialog();
    return false;
  }

  onEditProject(project: ProjectDto) {
    this.store.openEditProjectDialog(project);
  }

  onDeleteProject(project: ProjectDto) {
    this.store.deleteProjectConfirmation(project);
  }
}
