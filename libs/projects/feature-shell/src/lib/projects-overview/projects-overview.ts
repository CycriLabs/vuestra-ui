import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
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
    MatDialogModule,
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
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1>{{ t('projects') }}</h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button eamx-button (click)="onCreateProject($event)">
          <eamx-icon>create</eamx-icon> {{ t('create') }}
        </button>
      </eamx-heading-actions-portal>

      <eamx-card>
        <eamx-card-content>
          <input
            class="mb-4"
            eamxAutofocus
            eamxInput
            placeholder="Search for projects..."
            type="text"
            [(ngModel)]="searchValue"
          />

          @if (projectsQuery.isLoading()) {
            <div
              *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
            ></div>
          } @else if (projectsQuery.isError()) {
            <eamx-api-error-box [query]="projectsQuery" />
          } @else if (projectsQuery.isSuccess()) {
            @if (projectsQuery.data().meta.totalCount === 0) {
              <eamx-empty-state
                icon="work"
                [text]="t('noProjectsDescription')"
                [title]="t('noProjectsTitle')"
              >
                <div class="flex gap-2" slot="actions">
                  <button eamx-button (click)="onCreateProject($event)">
                    <eamx-icon>add</eamx-icon>
                    {{ t('create') }}
                  </button>
                </div>
              </eamx-empty-state>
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
        </eamx-card-content>
      </eamx-card>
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
