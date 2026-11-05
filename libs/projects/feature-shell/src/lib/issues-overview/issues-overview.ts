import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellActions,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { QueryClient } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto } from '@vuestra/projects/api';
import { ISSUES_KEYS } from '@vuestra/projects/data-access';
import { IssueTable } from '@vuestra/projects/shared';
import { defined } from '@vuestra/utilities/rxjs';
import { IssuesOverviewStore } from './issues-overview-store';

@Component({
  selector: 'issues-overview',
  imports: [
    TranslocoDirective,
    Button,
    FeatureShellActions,
    FeatureShellTitle,
    Icon,
    IssueTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secIssuesOverview'">
      <ng-container *vxShellTitle>{{ t('issues') }}</ng-container>

      <ng-container *vxShellActions>
        <button variant="outline" vx-button (click)="onCreateIssue($event)">
          <vx-icon>create</vx-icon> {{ t('createIssue') }}
        </button>
        <button
          variant="outline"
          vx-button
          [disabled]="!selectionCount"
          (click)="onDeleteIssue($event)"
        >
          <vx-icon>delete</vx-icon> {{ t('deleteIssue') }}
          {{ selectionCount > 0 ? '(' + selectionCount + ')' : '' }}
        </button>
      </ng-container>

      <issue-table (selectionChange)="onSelectionChanged($event)" />
    </ng-container>
  `,
  providers: [IssuesOverviewStore],
  host: {
    class: 'flex flex-col h-full',
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class IssuesOverview {
  private readonly store = inject(IssuesOverviewStore);
  private readonly queryClient = inject(QueryClient);

  private selection: IssueDto[] = [];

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
        this.queryClient.invalidateQueries({ queryKey: ISSUES_KEYS.all() });
      },
    });
    return false;
  }

  onSelectionChanged($event: IssueDto[]) {
    this.selection = $event;
  }

  get selectionCount() {
    return this.selection.length;
  }
}
