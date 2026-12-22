import { Component, computed, inject } from '@angular/core';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { truthy } from '@vuestra/utilities/rxjs';
import {
  CreateIssueDialog,
  CreateIssueDialogData,
} from '../../dialogs/create-issue-dialog';
import { ViewIssueStore } from '../view-issue-store';
import { RelatedIssueRow, RelatedIssueTable } from './related-issue-table';

/** The child issues of the shown issue as a card with an add button. */
@Component({
  selector: 'issue-children',
  imports: [
    HasPermission,
    TranslocoDirective,
    Button,
    CardImports,
    Icon,
    RelatedIssueTable,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card-header>
        <vx-card-title>{{ t('children') }}</vx-card-title>
        <button
          *vxHasPermission="'issues.create'"
          size="sm"
          variant="outline"
          vx-button
          (click)="onAddChild()"
        >
          <vx-icon size="s">add</vx-icon>
          {{ t('add') }}
        </button>
      </vx-card-header>
      @if (rows().length > 0) {
        <related-issue-table [rows]="rows()" />
      } @else if (childrenQuery.isSuccess()) {
        <vx-card-content class="text-muted-foreground text-sm">
          {{ t('noChildren') }}
        </vx-card-content>
      }
    </vx-card>
  `,
})
export class IssueChildren {
  private readonly store = inject(ViewIssueStore);
  private readonly dialogService = inject(Dialog);

  protected readonly childrenQuery = this.store.issueChildrenQuery;
  protected readonly rows = computed<RelatedIssueRow[]>(() =>
    (this.childrenQuery.data()?.data ?? []).map(issue => ({
      id: issue.id,
      issue,
    }))
  );

  protected onAddChild() {
    const issue = this.store.issueQuery.data();
    if (!issue || this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open<boolean, CreateIssueDialogData>(CreateIssueDialog, {
        data: { parent: issue },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.childrenQuery.refetch());
  }
}
