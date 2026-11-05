import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { ApiErrorBox } from '@vuestra/components/notification';
import { PageEvent } from '@vuestra/components/paginator';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ProjectDto } from '@vuestra/projects/api';
import { ProjectList } from '@vuestra/projects/shared';
import { ProjectsOverviewStore } from './projects-overview-store';

@Component({
  selector: 'project-overview',
  imports: [
    FormsModule,
    TranslocoDirective,
    ApiErrorBox,
    AutofocusDirective,
    Button,
    CardImports,
    EmptyState,
    Icon,
    Input,
    FeatureShellActions,
    FeatureShellTitle,
    SkeletonDirective,
    ProjectList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <ng-container *vxShellTitle>{{ t('projects') }}</ng-container>

      <ng-container *vxShellActions>
        <button vx-button (click)="onCreateProject($event)">
          <vx-icon>create</vx-icon> {{ t('create') }}
        </button>
      </ng-container>

      <vx-card>
        <vx-card-content>
          <input
            class="mb-4"
            placeholder="Search for projects..."
            type="text"
            vxAutofocus
            vxInput
            [(ngModel)]="searchValue"
          />

          @if (projectsQuery.isLoading()) {
            <div
              *vxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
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
                  <button vx-button (click)="onCreateProject($event)">
                    <vx-icon>add</vx-icon>
                    {{ t('create') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              <project-list
                [pageIndex]="pageIndex()"
                [pageSize]="pageSize()"
                [projects]="projectsQuery.data()"
                [total]="totalCount()"
                (delete)="onDeleteProject($event)"
                (pageChange)="onPageChange($event)"
              />
            }
          }
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  providers: [ProjectsOverviewStore],
  host: {
    '(document:keydown.c)': 'onCreateProject($event)',
  },
})
export class ProjectsOverview {
  private readonly store = inject(ProjectsOverviewStore);

  protected readonly projectsQuery = this.store.projectsQuery;
  readonly totalCount = computed(
    () => this.projectsQuery.data()?.meta.totalCount || 0
  );
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;

  protected readonly searchValue = this.store.searchValue;

  protected onPageChange($event: PageEvent) {
    this.store.setPage($event);
  }

  onCreateProject($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    this.store.openCreateProjectDialog();
    return false;
  }

  onDeleteProject(project: ProjectDto) {
    this.store.deleteProjectConfirmation(project);
  }
}
