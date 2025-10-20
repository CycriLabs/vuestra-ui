import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { ViewState } from '@eam-js/components/view-container';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectList } from '@eam-js/projects/ui';
import { ProjectsOverviewStore } from './projects-overview-store';
import { ProjectSearch } from './ui/project-search';

@Component({
  selector: 'project-overview',
  imports: [
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatIcon,
    HeadingActionsPortalComponent,
    TranslocoDirective,
    ProjectSearch,
    ProjectList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button mat-stroked-button (click)="onCreateProject($event)">
          <mat-icon>create</mat-icon> {{ t('create') }}
        </button>
      </eamx-heading-actions-portal>

      <mat-card>
        <mat-card-content>
          <project-search [(searchValue)]="searchValue" />
          <project-list [view]="view()" (delete)="onDeleteProject($event)" />
        </mat-card-content>
      </mat-card>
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

  private readonly projectsQuery = this.store.projectsQuery;

  protected readonly view = computed<ViewState<ProjectDto[]>>(() => ({
    loaded: this.projectsQuery.isFetched(),
    loading: this.projectsQuery.isLoading(),
    error: this.projectsQuery.error()?.message,
    data: this.projectsQuery.data()?.data || [],
  }));
  protected readonly searchValue = this.store.searchValue;

  onCreateProject($event: KeyboardEvent | MouseEvent) {
    if ($event.target instanceof HTMLInputElement) {
      return true;
    }

    this.store.openCreateProjectDialog();
    return false;
  }

  onDeleteProject(project: ProjectDto) {
    this.store.deleteProjectConfirmation(project);
  }
}
