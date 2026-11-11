import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { FilterChipMenu, FilterOption } from '@vuestra/components/filter-chip';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TableState } from '@vuestra/components/table';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  ProjectDto,
  ProjectType,
  ProjectTypeMapping,
} from '@vuestra/projects/api';
import { ProjectTable } from '@vuestra/projects/shared';
import {
  ProjectsOverviewStore,
  ProjectStatusFilter,
} from './projects-overview-store';

@Component({
  selector: 'project-overview',
  imports: [
    FormsModule,
    TranslocoDirective,
    ApiErrorBox,
    AutofocusDirective,
    Button,
    Card,
    EmptyState,
    FeatureShellSlotImports,
    FilterChipMenu,
    Icon,
    Input,
    SelectButtonImports,
    SkeletonDirective,
    ProjectTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <ng-container *vxShellTitle>{{ t('projects') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <ng-container *vxShellActions>
        <button vx-button (click)="onCreateProject($event)">
          <vx-icon>add</vx-icon> {{ t('newProject') }}
        </button>
      </ng-container>

      <div class="mb-4 flex flex-wrap items-center gap-2">
        <input
          class="max-w-105 min-w-48 flex-1"
          type="search"
          vxAutofocus
          vxInput
          [attr.aria-label]="t('search')"
          [placeholder]="t('search')"
          [(ngModel)]="searchValue"
        />

        <vx-select-button
          [attr.aria-label]="t('statusFilter')"
          [value]="status()"
          (valueChange)="onStatusChange($event)"
        >
          <vx-select-button-option value="all">
            {{ t('all') }}
          </vx-select-button-option>
          <vx-select-button-option value="active">
            {{ t('active') }}
          </vx-select-button-option>
          <vx-select-button-option value="archived">
            {{ t('archived') }}
          </vx-select-button-option>
        </vx-select-button>

        <vx-filter-chip-menu
          [label]="t('type')"
          [options]="typeOptions"
          [selected]="types()"
          (selectedChange)="onTypesChange($event)"
        />
      </div>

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
              <button vx-button (click)="onCreateProject($event)">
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

  protected readonly projectsQuery = this.store.projectsQuery;
  readonly totalCount = computed(
    () => this.projectsQuery.data()?.meta.totalCount || 0
  );
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;

  protected readonly searchValue = this.store.searchValue;
  protected readonly status = this.store.status;
  protected readonly types = this.store.types;

  protected readonly typeOptions: FilterOption<ProjectType>[] = (
    Object.entries(ProjectTypeMapping) as [ProjectType, string][]
  ).map(([value, label]) => ({ value, label: translate(label) }));

  protected onPageChange({ pageIndex, pageSize }: TableState) {
    this.store.setPage({ pageIndex, pageSize, length: this.totalCount() });
  }

  protected onStatusChange(status: unknown) {
    this.store.setStatus((status as ProjectStatusFilter | null) ?? 'all');
  }

  protected onTypesChange(types: readonly ProjectType[]) {
    this.store.setTypes([...types]);
  }

  onCreateProject($event: Event) {
    if (isTypingInForm($event)) {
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
