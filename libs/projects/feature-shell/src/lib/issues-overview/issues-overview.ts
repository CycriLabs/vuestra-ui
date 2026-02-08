import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { GridApi, GridReadyEvent } from '@eam-js/components/data-grid';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';
import { IssueTable } from '@eam-js/projects/shared';
import { defined } from '@eam-js/utilities/rxjs';
import { IssuesOverviewStore } from './issues-overview-store';

@Component({
  selector: 'issues-overview',
  imports: [
    TranslocoDirective,
    Button,
    HeadingActionsPortalComponent,
    Icon,
    IssueTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secIssuesOverview'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1>{{ t('issues') }}</h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button eamx-button variant="outline" (click)="onCreateIssue($event)">
          <eamx-icon>create</eamx-icon> {{ t('createIssue') }}
        </button>
        <button
          eamx-button
          variant="outline"
          [disabled]="!selectionCount"
          (click)="onDeleteIssue($event)"
        >
          <eamx-icon>delete</eamx-icon> {{ t('deleteIssue') }}
          {{ selectionCount > 0 ? '(' + selectionCount + ')' : '' }}
        </button>
      </eamx-heading-actions-portal>

      <issue-table
        (gridReady)="onGridReady($event)"
        (selectionChange)="onSelectionChanged($event)"
      />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [IssuesOverviewStore],
  host: {
    class: 'flex flex-col h-full',
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class IssuesOverview {
  private readonly store = inject(IssuesOverviewStore);

  private selection: IssueDto[] = [];
  private gridApi?: GridApi = undefined;

  onDeleteIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    return this.store.openDeleteIssuesDialog(this.selection);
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
        if (this.gridApi) {
          this.gridApi.purgeInfiniteCache();
        }
      },
    });
    return false;
  }

  onGridReady($event: GridReadyEvent) {
    this.gridApi = $event.api;
  }

  onSelectionChanged($event: IssueDto[]) {
    this.selection = $event;
  }

  get selectionCount() {
    return this.selection.length;
  }
}
