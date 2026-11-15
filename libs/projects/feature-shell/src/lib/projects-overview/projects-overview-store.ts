import { inject, Injector } from '@angular/core';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  filterState,
  multiSelectFilter,
  searchFilter,
  selectFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { composeMixins, Pagination } from '@vuestra/core/data-access';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { translate } from '@vuestra/core/i18n';
import {
  ProjectDto,
  ProjectState,
  ProjectType,
  ProjectTypeMapping,
} from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { CreateProjectDialog } from '../dialogs/create-project-dialog';
import {
  EditProjectDialog,
  EditProjectDialogData,
} from '../dialogs/edit-project-dialog';

const I18N = 'projects.secOverview';

/** Values of the status filter; without it, all projects are shown. */
const PROJECT_STATUSES = ['active', 'archived'] as const;
type ProjectStatusFilter = (typeof PROJECT_STATUSES)[number];

const STATUS_STATES: Record<ProjectStatusFilter, ProjectState[]> = {
  active: ['ACTIVE'],
  archived: ['ARCHIVED'],
};

export class ProjectsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly projectsRepository = inject(ProjectsRepository);

  private readonly typeOptions: FilterOption<ProjectType>[] = (
    Object.entries(ProjectTypeMapping) as [ProjectType, string][]
  ).map(([value, label]) => ({ value, label: translate(label) }));

  /** The filters of the bar; a change shows the first page. */
  readonly filters = filterState(
    {
      search: searchFilter({ label: `${I18N}.search` }),
      status: selectFilter({
        label: `${I18N}.statusFilter`,
        options: () =>
          PROJECT_STATUSES.map(value => ({
            value,
            label: translate(`${I18N}.${value}`),
          })),
        values: PROJECT_STATUSES,
      }),
      type: multiSelectFilter({
        label: `${I18N}.type`,
        options: () => this.typeOptions,
        values: this.typeOptions.map(option => option.value),
      }),
    },
    { onChange: () => this.pageIndex.set(this.getFirstPage()) }
  );

  readonly projectsQuery = injectQuery(() => {
    const { search, status, type } = this.filters.value();
    return this.projectsRepository.projects({
      title: search || undefined,
      state: status ? STATUS_STATES[status] : undefined,
      type: type.length > 0 ? [...type] : undefined,
      $top: this.pageSize(),
      $skip: this.offset(),
    });
  });

  readonly createProjectMutation = injectMutation(() =>
    this.projectsRepository.createProject()
  );

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  openCreateProjectDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService.open(CreateProjectDialog, {
      injector: this.injector,
    });
  }

  openEditProjectDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open<boolean, EditProjectDialogData>(EditProjectDialog, {
        injector: this.injector,
        data: { project },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.projectsQuery.refetch());
  }

  deleteProjectConfirmation(project: ProjectDto) {
    this.confirmationService
      .open({
        title: 'projects.notifications.deleteProject.title',
        message: 'projects.notifications.deleteProject.message',
        params: {
          project,
        },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(project, {
          onSuccess: () => {
            this.projectsQuery.refetch();
          },
        })
      );
  }
}
