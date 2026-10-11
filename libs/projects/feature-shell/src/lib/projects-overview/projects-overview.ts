import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { ApiErrorBox } from '@eam-js/components/notification';
import { PageEvent } from '@eam-js/components/paginator';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectList } from '@eam-js/projects/shared';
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
    HeadingActionsPortalComponent,
    SkeletonDirective,
    ProjectList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <vx-heading-actions-portal id="projects-shell-title__portal">
        <h1>{{ t('projects') }}</h1>
      </vx-heading-actions-portal>

      <vx-heading-actions-portal id="projects-shell-actions__portal">
        <button vx-button (click)="onCreateProject($event)">
          <vx-icon>create</vx-icon> {{ t('create') }}
        </button>
      </vx-heading-actions-portal>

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
  changeDetection: ChangeDetectionStrategy.OnPush,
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
