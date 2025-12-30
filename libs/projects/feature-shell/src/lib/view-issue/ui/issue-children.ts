import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ViewIssueStore } from '../view-issue-store';
import { SimpleIssueList } from './simple-issue-list';

@Component({
  selector: 'issue-children',
  imports: [TranslocoDirective, SimpleIssueList],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <h3 class="text-xl font-bold">{{ t('children') }}</h3>

      @if (childrenQuery.isSuccess()) {
        @if (childrenQuery.data().data.length > 0) {
          <simple-issue-list [issues]="childrenQuery.data().data" />
        } @else {
          <p class="eamx-text-muted">{{ t('noChildren') }}</p>
        }
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueChildren {
  private readonly store = inject(ViewIssueStore);

  protected readonly childrenQuery = this.store.issueChildrenQuery;
}
