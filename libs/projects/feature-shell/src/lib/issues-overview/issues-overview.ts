import { Component, computed, inject } from '@angular/core';
import { PermissionsService } from '@vuestra/access/data-access';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { Tooltip } from '@vuestra/components/tooltip';
import { QueryClient } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { personName } from '@vuestra/persons/api';
import { ISSUES_KEYS } from '@vuestra/projects/data-access';
import { IssueTable } from '@vuestra/projects/shared';
import { WorkflowStateLabel } from '@vuestra/projects/ui';
import { defined } from '@vuestra/utilities/rxjs';
import { IssuesOverviewStore } from './issues-overview-store';

/** Value of the menu item that unassigns the selected issues. */
const UNASSIGN = { unassign: true } as const;

@Component({
  selector: 'issues-overview',
  imports: [
    HasPermission,
    TranslocoDirective,
    Button,
    Card,
    FeatureShellSlotImports,
    FilterBar,
    Icon,
    MenuImports,
    Tooltip,
    IssueTable,
    WorkflowStateLabel,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secIssuesOverview'">
      <ng-container *vxShellTitle>{{ t('issues') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <ng-container *vxShellActions>
        <button
          *hasPermission="'issues.create'"
          vx-button
          (click)="onCreateIssue($event)"
        >
          <vx-icon>add</vx-icon> {{ t('newIssue') }}
        </button>
      </ng-container>

      <vx-filter-bar class="mb-4" [label]="t('filters')" [state]="filters" />

      @if (selection().length > 0) {
        <div
          class="border-primary bg-secondary text-secondary-foreground mb-3 flex flex-wrap items-center gap-1 rounded-lg border px-3 py-1.5 text-sm"
          role="toolbar"
          [attr.aria-label]="t('bulk.label')"
        >
          <span class="me-2 font-medium">
            {{ t('bulk.selected', { count: selection().length }) }}
          </span>

          <span class="inline-flex" [vxTooltip]="bulkHint(t)">
            <button
              size="sm"
              variant="none"
              vx-button
              [vxMenuTrigger]="stateMenu"
              [vxMenuTriggerDisabled]="moveTargets().length === 0"
            >
              <vx-icon size="s">swap_horiz</vx-icon> {{ t('bulk.move.action') }}
            </button>
          </span>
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

          <span class="inline-flex" [vxTooltip]="bulkHint(t)">
            <button
              size="sm"
              variant="none"
              vx-button
              [vxMenuTrigger]="assignMenu"
              [vxMenuTriggerDisabled]="!selectionProject() || selectionLocked()"
            >
              <vx-icon size="s">person_add</vx-icon>
              {{ t('bulk.assign.action') }}
            </button>
          </span>
          <vx-menu
            #assignMenu="ngMenu"
            class="max-h-80 min-w-48 overflow-y-auto"
            (itemSelected)="onAssign($event)"
          >
            @for (person of assignees(); track person.id) {
              <div vxMenuItem [value]="person.id">
                {{ person.name }}
                @if (person.email) {
                  <span class="text-muted-foreground text-xs">
                    {{ person.email }}
                  </span>
                }
              </div>
            }
            <vx-menu-separator />
            <div vxMenuItem [value]="unassign">
              {{ t('bulk.assign.unassign') }}
            </div>
          </vx-menu>

          <span class="inline-flex" [vxTooltip]="readonlyHint(t)">
            <button
              class="text-destructive"
              size="sm"
              variant="none"
              vx-button
              [disabled]="selectionLocked()"
              (click)="onDeleteIssues($event)"
            >
              <vx-icon size="s">delete</vx-icon> {{ t('bulk.delete.action') }}
            </button>
          </span>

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

      <vx-card class="min-h-0 flex-1" flush>
        <issue-table
          class="min-h-0 flex-1"
          [filter]="requestParams()"
          [table]="table"
          [(selected)]="selection"
        />
      </vx-card>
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
  private readonly permissions = inject(PermissionsService);

  protected readonly filters = this.store.filters;
  protected readonly table = this.store.table;
  protected readonly requestParams = this.store.requestParams;
  protected readonly selection = this.store.selection;
  protected readonly selectionProject = this.store.selectionProject;
  protected readonly selectionLocked = this.store.selectionLocked;
  protected readonly moveTargets = this.store.moveTargets;
  protected readonly unassign = UNASSIGN;

  protected readonly assignees = computed(() =>
    (this.store.selectionAssigneesQuery.data()?.data ?? []).map(person => ({
      id: person.id,
      name: personName(person),
      email: person.email,
    }))
  );

  /** Why the selected issues can't be moved or assigned, if so. */
  protected bulkHint(translate: (key: string) => string): string | null {
    return (
      this.readonlyHint(translate) ??
      (this.selectionProject() ? null : translate('bulk.oneProject'))
    );
  }

  /** Why the selected issues can't be changed at all, if so. */
  protected readonlyHint(translate: (key: string) => string): string | null {
    if (!this.store.selectionReadonly()) {
      return null;
    }
    return translate(
      this.selectionProject() ? 'bulk.readonly' : 'bulk.someReadonly'
    );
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
    if (isTypingInForm($event) || !this.permissions.has('issues.create')) {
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
