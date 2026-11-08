import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellActions,
  FeatureShellDescription,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { QueryClient } from '@vuestra/core/http';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  IssuePriority,
  IssuePriorityMapping,
  IssueType,
  IssueTypeMapping,
} from '@vuestra/projects/api';
import { ISSUES_KEYS } from '@vuestra/projects/data-access';
import {
  FilterChipMenu,
  FilterOption,
  IssueTable,
  personName,
} from '@vuestra/projects/shared';
import { WorkflowStateLabel } from '@vuestra/projects/ui';
import { defined } from '@vuestra/utilities/rxjs';
import { IssueFilter, IssuesOverviewStore } from './issues-overview-store';

/** Value of the menu item that unassigns the selected issues. */
const UNASSIGN = { unassign: true } as const;

function options<T extends string>(
  mapping: Record<T, string>
): FilterOption<T>[] {
  return (Object.entries(mapping) as [T, string][]).map(([value, label]) => ({
    value,
    label: translate(label),
  }));
}

@Component({
  selector: 'issues-overview',
  imports: [
    TranslocoDirective,
    Button,
    FeatureShellActions,
    FeatureShellDescription,
    FeatureShellTitle,
    Icon,
    MenuImports,
    FilterChipMenu,
    IssueTable,
    WorkflowStateLabel,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secIssuesOverview'">
      <ng-container *vxShellTitle>{{ t('issues') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <ng-container *vxShellActions>
        <button vx-button (click)="onCreateIssue($event)">
          <vx-icon>add</vx-icon> {{ t('newIssue') }}
        </button>
      </ng-container>

      <div class="mb-4 flex flex-wrap items-center gap-2">
        <filter-chip-menu
          [label]="t('project')"
          [options]="projectOptions()"
          [selected]="filter().project"
          (selectedChange)="onFilterChange('project', $event)"
        />
        <filter-chip-menu
          [label]="t('state')"
          [options]="stateOptions()"
          [selected]="filter().state"
          (selectedChange)="onFilterChange('state', $event)"
        />
        <filter-chip-menu
          [label]="t('assignee')"
          [options]="assigneeOptions()"
          [selected]="filter().assignee"
          (selectedChange)="onFilterChange('assignee', $event)"
        />
        <filter-chip-menu
          [label]="t('priority')"
          [options]="priorityOptions"
          [selected]="filter().priority"
          (selectedChange)="onFilterChange('priority', $event)"
        />
        <filter-chip-menu
          [label]="t('type')"
          [options]="typeOptions"
          [selected]="filter().type"
          (selectedChange)="onFilterChange('type', $event)"
        />
      </div>

      @if (selection().length > 0) {
        <div
          class="border-primary bg-secondary text-secondary-foreground mb-3 flex flex-wrap items-center gap-1 rounded-(--card-radius) border px-3 py-1.5 text-sm"
          role="toolbar"
          [attr.aria-label]="t('bulk.label')"
        >
          <span class="me-2 font-medium">
            {{ t('bulk.selected', { count: selection().length }) }}
          </span>

          <button
            size="sm"
            variant="none"
            vx-button
            [attr.title]="selectionProject() ? null : t('bulk.oneProject')"
            [vxMenuTrigger]="stateMenu"
            [vxMenuTriggerDisabled]="moveTargets().length === 0"
          >
            <vx-icon size="s">swap_horiz</vx-icon> {{ t('bulk.move.action') }}
          </button>
          <vx-menu
            #stateMenu="ngMenu"
            class="min-w-48"
            (itemSelected)="onMoveToState($event)"
          >
            @for (state of moveTargets(); track state.id) {
              <div vxMenuItem [value]="state.id">
                <workflow-state-label [state]="state" />
              </div>
            }
          </vx-menu>

          <button
            size="sm"
            variant="none"
            vx-button
            [attr.title]="selectionProject() ? null : t('bulk.oneProject')"
            [vxMenuTrigger]="assignMenu"
            [vxMenuTriggerDisabled]="!selectionProject()"
          >
            <vx-icon size="s">person_add</vx-icon>
            {{ t('bulk.assign.action') }}
          </button>
          <vx-menu
            #assignMenu="ngMenu"
            class="max-h-80 min-w-48 overflow-y-auto"
            (itemSelected)="onAssign($event)"
          >
            @for (person of assignees(); track person.id) {
              <div vxMenuItem [value]="person.id">{{ person.name }}</div>
            }
            <vx-menu-separator />
            <div vxMenuItem [value]="unassign">
              {{ t('bulk.assign.unassign') }}
            </div>
          </vx-menu>

          <button
            class="text-destructive"
            size="sm"
            variant="none"
            vx-button
            (click)="onDeleteIssues($event)"
          >
            <vx-icon size="s">delete</vx-icon> {{ t('bulk.delete.action') }}
          </button>

          <button
            class="ms-auto"
            size="icon-s"
            variant="none"
            vx-button
            [attr.aria-label]="t('bulk.clear')"
            (click)="selection.set([])"
          >
            <vx-icon size="s">close</vx-icon>
          </button>
        </div>
      }

      <issue-table
        class="bg-card text-card-foreground min-h-0 flex-1 overflow-hidden rounded-(--card-radius) border shadow-(--card-shadow)"
        [filter]="requestParams()"
        [(selected)]="selection"
      />
    </ng-container>
  `,
  providers: [IssuesOverviewStore],
  host: {
    class: 'flex flex-col h-full',
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteIssues($event)',
  },
})
export class IssuesOverview {
  private readonly store = inject(IssuesOverviewStore);
  private readonly queryClient = inject(QueryClient);

  protected readonly filter = this.store.filter;
  protected readonly requestParams = this.store.requestParams;
  protected readonly selection = this.store.selection;
  protected readonly selectionProject = this.store.selectionProject;
  protected readonly moveTargets = this.store.moveTargets;
  protected readonly unassign = UNASSIGN;

  protected readonly priorityOptions =
    options<IssuePriority>(IssuePriorityMapping);
  protected readonly typeOptions = options<IssueType>(IssueTypeMapping);
  protected readonly projectOptions = computed<FilterOption<string>[]>(() =>
    (this.store.projectsQuery.data()?.data ?? []).map(project => ({
      value: project.id,
      label: project.title,
    }))
  );
  protected readonly stateOptions = computed<FilterOption<string>[]>(() =>
    (this.store.workflowsQuery.data()?.data ?? []).flatMap(workflow =>
      [...workflow.states]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map(state => ({
          value: state.id,
          label: state.name,
          group: workflow.name,
        }))
    )
  );
  protected readonly assigneeOptions = computed<FilterOption<string>[]>(() =>
    (this.store.personsQuery.data()?.data ?? [])
      .map(person => ({ value: person.id, label: personName(person) }))
      .sort((a, b) => a.label.localeCompare(b.label))
  );
  protected readonly assignees = computed(() =>
    (this.store.selectionAssigneesQuery.data()?.data ?? []).map(person => ({
      id: person.id,
      name: personName(person),
    }))
  );

  protected onFilterChange<K extends keyof IssueFilter>(
    key: K,
    values: IssueFilter[K]
  ) {
    this.store.setFilter(key, values);
  }

  protected onMoveToState(stateId: unknown) {
    this.store.moveToState(stateId as string);
  }

  protected onAssign(value: unknown) {
    this.store.assign(value === UNASSIGN ? null : (value as string));
  }

  onDeleteIssues($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    return this.store.openDeleteIssuesDialog();
  }

  onCreateIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const ref = this.store.openCreateIssueDialog();
    if (!ref) {
      return true;
    }

    ref.closed.pipe(defined()).subscribe({
      next: () => {
        this.queryClient.invalidateQueries({ queryKey: ISSUES_KEYS.all() });
      },
    });
    return false;
  }
}
