import { computed, inject, Injector, signal } from '@angular/core';
import { CollectionDto, createPayload } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { multiSelectFilter } from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@vuestra/core/http';
import { translate } from '@vuestra/core/i18n';
import {
  BulkIssuesResultDto,
  BulkUpdateIssuesDto,
  IssueDto,
  IssuePriority,
  IssuePriorityMapping,
  IssuesRequestParamDto,
  IssueType,
  IssueTypeMapping,
} from '@vuestra/projects/api';
import {
  ISSUES_KEYS,
  IssuesApiService,
  PROJECT_ISSUES_KEYS,
  PROJECTS_KEYS,
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { personName, PersonSummaryDto } from '@vuestra/persons/api';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { issueTableState } from '@vuestra/projects/shared';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import {
  commonProject,
  failedIssueList,
  failedIssues,
  moveTargets,
  projectSlugs,
  withFreshData,
} from './bulk-actions';

const I18N = 'projects.secIssuesOverview';

type BulkAction = 'move' | 'assign' | 'delete';

/** Leaves out empty filters, so they don't end up in the query. */
export function toRequestParams(
  filter: Record<string, readonly string[]>
): IssuesRequestParamDto {
  return Object.fromEntries(
    Object.entries(filter)
      .filter(([, values]) => values.length > 0)
      .map(([key, values]) => [key, [...values]])
  );
}

function mappingOptions<T extends string>(
  mapping: Record<T, string>
): FilterOption<T>[] {
  return (Object.entries(mapping) as [T, string][]).map(([value, label]) => ({
    value,
    label: translate(label),
  }));
}

/** With the email, if there is one, to tell persons of the same name apart. */
function personOption(person: PersonSummaryDto): FilterOption<string> {
  return {
    value: person.id,
    label: personName(person),
    group: person.email ?? undefined,
  };
}

export class IssuesOverviewStore {
  private readonly injector = inject(Injector);
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly issuesApiService = inject(IssuesApiService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly projectsRepository = inject(ProjectsRepository);
  private readonly personsRepository = inject(PersonsRepository);
  private readonly queryClient = inject(QueryClient);

  readonly selection = signal<readonly IssueDto[]>([]);

  /** Projects to filter by. */
  readonly projectsQuery = injectQuery(() =>
    this.projectsRepository.projects({ $top: 100 })
  );
  /** Workflows with their states, to filter by state. */
  readonly workflowsQuery = injectQuery(() =>
    this.projectsRepository.workflows()
  );

  private readonly assigneeSearch = signal('');
  /** Persons to filter the assignee by: the first ones, or the matches. */
  readonly personsQuery = injectQuery(() => ({
    ...this.personsRepository.persons({
      $top: 100,
      $skip: 0,
      search: this.assigneeSearch() || undefined,
    }),
    placeholderData: keepPreviousData,
  }));

  private readonly priorityOptions =
    mappingOptions<IssuePriority>(IssuePriorityMapping);
  private readonly typeOptions = mappingOptions<IssueType>(IssueTypeMapping);
  private readonly projectOptions = computed<FilterOption<string>[]>(() =>
    (this.projectsQuery.data()?.data ?? []).map(project => ({
      value: project.id,
      label: project.title,
    }))
  );
  private readonly stateOptions = computed<FilterOption<string>[]>(() =>
    (this.workflowsQuery.data()?.data ?? []).flatMap(workflow =>
      [...workflow.states]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map(state => ({
          value: state.id,
          label: state.name,
          group: workflow.name,
        }))
    )
  );
  private readonly assigneeOptions = computed<FilterOption<string>[]>(() =>
    (this.personsQuery.data()?.data ?? []).map(personOption)
  );
  private readonly selectedAssigneeOptions = computed<FilterOption<string>[]>(
    () =>
      (this.selectedPersonsQuery.data()?.data ?? [])
        .filter(person => this.selectedAssigneeIds().includes(person.id))
        .map(personOption)
  );
  /**
   * The persons to pick from. Without a search, they start with the selected
   * ones that are not among the first persons, so that they can be removed.
   */
  private readonly listedAssigneeOptions = computed<FilterOption<string>[]>(
    () => {
      const options = this.assigneeOptions();
      if (this.assigneeSearch()) {
        return options;
      }
      const listed = new Set(options.map(option => option.value));
      return [
        ...this.selectedAssigneeOptions().filter(
          option => !listed.has(option.value)
        ),
        ...options,
      ];
    }
  );

  /**
   * Filters, page, sort and columns of the issues; a change of the filters,
   * page or sort clears the selection.
   */
  readonly table = issueTableState({
    filters: {
      project: multiSelectFilter({
        label: `${I18N}.project`,
        options: this.projectOptions,
      }),
      state: multiSelectFilter({
        label: `${I18N}.state`,
        options: this.stateOptions,
      }),
      assignee: multiSelectFilter({
        label: `${I18N}.assignee`,
        options: this.listedAssigneeOptions,
        remote: {
          search: text => this.assigneeSearch.set(text),
          selected: this.selectedAssigneeOptions,
          status: () =>
            this.personsQuery.isLoading()
              ? 'loading'
              : this.personsQuery.isError()
                ? 'error'
                : null,
        },
      }),
      priority: multiSelectFilter({
        label: `${I18N}.priority`,
        options: () => this.priorityOptions,
        values: this.priorityOptions.map(option => option.value),
      }),
      type: multiSelectFilter({
        label: `${I18N}.type`,
        options: () => this.typeOptions,
        values: this.typeOptions.map(option => option.value),
      }),
    },
    onChange: () => this.selection.set([]),
  });
  readonly filters = this.table.filters;
  private readonly selectedAssigneeIds = computed(
    (): readonly string[] => this.filters.value().assignee
  );
  /** The persons of the filter, whom the matches may lack. */
  private readonly selectedPersonsQuery = injectQuery(() => {
    const id = this.selectedAssigneeIds();
    return {
      ...this.personsRepository.persons({ $top: id.length, $skip: 0, id }),
      enabled: id.length > 0,
      placeholderData: keepPreviousData,
    };
  });

  readonly requestParams = computed<IssuesRequestParamDto>(() =>
    toRequestParams(this.filters.value())
  );

  /** Project of all selected issues; bulk changes need a single project. */
  readonly selectionProject = computed(() => commonProject(this.selection()));

  /** The project of an issue only has the permission if loaded itself. */
  private readonly selectionProjectsQuery = injectQuery(() => {
    const slugs = projectSlugs(this.selection());
    return {
      queryKey: [...PROJECTS_KEYS.all(), 'selection', slugs],
      queryFn: () =>
        Promise.all(
          slugs.map(slug =>
            this.queryClient.fetchQuery(this.projectsRepository.project(slug))
          )
        ),
      enabled: slugs.length > 0,
    };
  });
  /** Whether the user can only view the project of some selected issues. */
  readonly selectionReadonly = computed(
    () =>
      this.selectionProjectsQuery
        .data()
        ?.some(project => project.myPermission === 'READ') ?? false
  );
  /** Whether the selected issues can't be changed, or it isn't known yet. */
  readonly selectionLocked = computed(
    () => this.selectionProjectsQuery.isLoading() || this.selectionReadonly()
  );

  private readonly selectionWorkflowQuery = injectQuery(() =>
    this.projectsRepository.workflow(this.selectionProject()?.workflowId ?? '')
  );
  /** States all selected issues can be moved to. */
  readonly moveTargets = computed(() =>
    this.selectionLocked()
      ? []
      : moveTargets(this.selectionWorkflowQuery.data(), this.selection())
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
    if (selection.length === 0 || this.selectionLocked()) {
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
    this.updateIssues(this.selection(), { assignee: personId ?? '' }, 'assign');
  }

  private updateIssues(
    issues: readonly IssueDto[],
    change: Omit<BulkUpdateIssuesDto, 'issueIds'>,
    action: 'move' | 'assign'
  ) {
    this.issuesApiService
      .bulkUpdate(
        createPayload({ issueIds: issues.map(issue => issue.id), ...change })
      )
      .subscribe({
        next: ({ data }) => this.report(action, issues, data),
        error: (err: ApiError) => this.reportError(action, err),
      });
  }

  private deleteIssues(selection: readonly IssueDto[]) {
    this.issuesApiService
      .bulkDelete(createPayload({ issueIds: selection.map(issue => issue.id) }))
      .subscribe({
        next: ({ data }) => this.report('delete', selection, data),
        error: (err: ApiError) => this.reportError('delete', err),
      });
  }

  /**
   * Refreshes the issues and keeps the ones the action failed for selected,
   * so they stay visible in the table and the bar.
   */
  private report(
    action: BulkAction,
    issues: readonly IssueDto[],
    result: BulkIssuesResultDto
  ) {
    void this.refresh(failedIssues(issues, result));
    const title = translate(`${I18N}.bulk.${action}.title`);
    if (result.failed.length === 0) {
      this.toastService.success({
        title,
        message: translate(`${I18N}.bulk.${action}.success`, {
          count: result.succeeded.length,
        }),
      });
      return;
    }

    this.toastService.error({
      title,
      message: translate(`${I18N}.bulk.${action}.partial`, {
        count: result.succeeded.length,
        total: issues.length,
        issues: failedIssueList(issues, result),
      }),
    });
  }

  private reportError(action: BulkAction, err: ApiError) {
    this.toastService.error({
      title: translate(`${I18N}.bulk.${action}.title`),
      message: translate(`${I18N}.bulk.error`, { message: err.message }),
    });
  }

  /**
   * Reloads the issues and selects the given ones; once reloaded, they are
   * replaced by their current version, so e.g. the move targets fit their
   * state.
   */
  private async refresh(selection: readonly IssueDto[] = []) {
    this.selection.set(selection);
    await Promise.all([
      this.queryClient.invalidateQueries({ queryKey: ISSUES_KEYS.all() }),
      this.queryClient.invalidateQueries({
        queryKey: PROJECT_ISSUES_KEYS.all(),
      }),
    ]);
    if (selection.length === 0) {
      return;
    }

    const fresh = this.queryClient
      .getQueriesData<CollectionDto<IssueDto>>({
        queryKey: [...ISSUES_KEYS.all(), 'criteria'],
      })
      .flatMap(([, data]) => data?.data ?? []);
    this.selection.update(issues => withFreshData(issues, fresh));
  }
}
