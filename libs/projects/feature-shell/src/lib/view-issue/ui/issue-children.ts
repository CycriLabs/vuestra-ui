import { Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Dialog } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  CreateIssueDialog,
  CreateIssueDialogData,
} from '../../dialogs/create-issue-dialog';
import { ViewIssueStore } from '../view-issue-store';
import { SimpleIssueList } from './simple-issue-list';

@Component({
  selector: 'issue-children',
  imports: [TranslocoDirective, Button, Icon, SimpleIssueList],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <div class="flex items-center justify-between">
        <h3 class="text-xl font-bold">{{ t('children') }}</h3>

        <button
          eamx-button
          variant="none"
          [attr.aria-label]="t('addChild')"
          (click)="onAddChild()"
        >
          <eamx-icon>add</eamx-icon>
        </button>
      </div>

      @if (childrenQuery.isSuccess()) {
        @if (childrenQuery.data().data.length > 0) {
          <simple-issue-list [issues]="childrenQuery.data().data" />
        } @else {
          <button eamx-button variant="none" (click)="onAddChild()">
            {{ t('noChildren') }}
          </button>
        }
      }
    </ng-container>
  `,
})
export class IssueChildren {
  private readonly store = inject(ViewIssueStore);
  private readonly dialogService = inject(Dialog);

  protected readonly childrenQuery = this.store.issueChildrenQuery;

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
