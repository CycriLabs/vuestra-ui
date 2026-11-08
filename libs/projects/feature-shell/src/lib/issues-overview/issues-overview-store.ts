import { computed, inject, Injector, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { translate } from '@vuestra/core/i18n';
import {
  IssueDto,
  IssuePriority,
  IssuesRequestParamDto,
  IssueType,
  UpdateIssueDto,
} from '@vuestra/projects/api';
import {
  ISSUES_KEYS,
  IssuesApiService,
  PROJECT_ISSUES_KEYS,
  PROJECTS_KEYS,
  ProjectIssuesApiService,
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { catchError, forkJoin, lastValueFrom, map, of } from 'rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import { commonProject, moveTargets } from './bulk-actions';

const I18N = 'projects.secIssuesOverview';

/** Selected values of the filter chips of the issues overview. */
export interface IssueFilter {
  project: readonly string[];
  state: readonly string[];
  assignee: readonly string[];
  priority: readonly IssuePriority[];
  type: readonly IssueType[];
}

const EMPTY_FILTER: IssueFilter = {
  project: [],
  state: [],
  assignee: [],
  priority: [],
  type: [],
};

/** Leaves out empty filters, so they don't end up in the query. */
export function toRequestParams(filter: IssueFilter): IssuesRequestParamDto {
  return Object.fromEntries(
    Object.entries(filter)
      .filter(([, values]) => values.length > 0)
      .map(([key, values]) => [key, [...values]])
  );
}

export class IssuesOverviewStore {
  private readonly injector = inject(Injector);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly issuesApiService = inject(IssuesApiService);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);
  private readonly personsRepository = inject(PersonsRepository);
  private readonly queryClient = inject(QueryClient);

  readonly filter = signal<IssueFilter>(EMPTY_FILTER);
  readonly requestParams = computed(() => toRequestParams(this.filter()));
  readonly selection = signal<readonly IssueDto[]>([]);

  /** Projects to filter by. */
  readonly projectsQuery = injectQuery(() =>
    this.projectsRepository.projects({ $top: 100 })
  );
  /** Workflows with their states, to filter by state. */
  readonly workflowsQuery = injectQuery(() =>
    this.projectsRepository.workflows()
  );

  /** Persons to filter the assignee by. */
  readonly personsQuery = injectQuery(() =>
    this.personsRepository.persons({ $top: 100, $skip: 0 })
  );

  /** Project of all selected issues; bulk changes need a single project. */
  readonly selectionProject = computed(() => commonProject(this.selection()));

  private readonly selectionWorkflowQuery = injectQuery(() =>
    this.projectsRepository.workflow(this.selectionProject()?.workflowId ?? '')
  );
  /** States all selected issues can be moved to. */
  readonly moveTargets = computed(() =>
    moveTargets(this.selectionWorkflowQuery.data(), this.selection())
  );

  /** Members of the project of the selected issues, to assign them. */
  readonly selectionAssigneesQuery = injectQuery(() => {
    const slug = this.selectionProject()?.slug ?? '';
    return {
      queryKey: [...PROJECTS_KEYS.projectTeam(slug), 'all'],
      queryFn: () =>
        lastValueFrom(this.projectsApiService.getProjectAssignees(slug)),
      staleTime: 5 * 60 * 1000,
      enabled: !!slug,
    };
  });

  setFilter<K extends keyof IssueFilter>(key: K, values: IssueFilter[K]) {
    this.filter.update(filter => ({ ...filter, [key]: values }));
    this.selection.set([]);
  }

  openCreateIssueDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    return this.dialogService.open(CreateIssueDialog, {
      injector: this.injector,
    });
  }

  openDeleteIssuesDialog(): boolean {
    const selection = this.selection();
    if (selection.length === 0) {
      return true;
    }

    if (this.dialogService.openDialogs.length > 0) {
      return true;
    }

    this.confirmationSvc
      .open({
        title: `${I18N}.deleteDialog.title`,
        message: `${I18N}.deleteDialog.message`,
        params: { count: selection.length },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteIssues(selection));
    return false;
  }

  /** Moves the selected issues that aren't in the state yet into it. */
  moveToState(workflowStateId: string) {
    const issues = this.selection().filter(
      issue => issue.workflowStateId !== workflowStateId
    );
    this.updateIssues(issues, { workflowStateId }, 'move');
  }

  /** Assigns the selected issues to the person, or unassigns them. */
  assign(personId: string | null) {
    this.updateIssues(this.selection(), { assignee: personId }, 'assign');
  }

  private updateIssues(
    issues: readonly IssueDto[],
    payload: UpdateIssueDto,
    action: 'move' | 'assign'
  ) {
    if (issues.length === 0) {
      return;
    }

    forkJoin(
      issues.map(issue =>
        this.projectIssuesApiService
          .update(issue.project.slug, issue.businessId, createPayload(payload))
          .pipe(
            map(() => true),
            catchError(() => of(false))
          )
      )
    ).subscribe(results => {
      const done = results.filter(Boolean).length;
      this.refresh();
      const params = { count: done, total: results.length };
      if (done === results.length) {
        this.toastService.success({
          title: translate(`${I18N}.bulk.${action}.title`),
          message: translate(`${I18N}.bulk.${action}.success`, params),
        });
      } else {
        this.toastService.error({
          title: translate(`${I18N}.bulk.${action}.title`),
          message: translate(`${I18N}.bulk.${action}.partial`, params),
        });
      }
    });
  }

  private deleteIssues(selection: readonly IssueDto[]) {
    this.issuesApiService
      .bulkDelete(createPayload({ issueIds: selection.map(issue => issue.id) }))
      .subscribe({
        next: () => {
          this.refresh();
          this.toastService.success({
            title: translate(`${I18N}.bulk.delete.title`),
            message: translate(`${I18N}.bulk.delete.success`, {
              count: selection.length,
            }),
          });
        },
        error: (err: ApiError) =>
          this.toastService.error({
            title: translate(`${I18N}.bulk.delete.title`),
            message: translate(`${I18N}.bulk.delete.error`, {
              message: err.message,
            }),
          }),
      });
  }

  private refresh() {
    this.selection.set([]);
    this.queryClient.invalidateQueries({ queryKey: ISSUES_KEYS.all() });
    this.queryClient.invalidateQueries({
      queryKey: PROJECT_ISSUES_KEYS.all(),
    });
  }
}
