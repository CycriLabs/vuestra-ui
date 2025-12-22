import { KeyValuePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto, IssueRelationshipType } from '@eam-js/projects/api';
import { ViewIssueStore } from '../view-issue-store';
import { SimpleIssueList } from './simple-issue-list';

@Component({
  selector: 'issue-relationships',
  imports: [KeyValuePipe, TranslocoDirective, SimpleIssueList],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <h3 class="text-xl font-bold">{{ t('relationships') }}</h3>

      @if (relationshipsQuery.isSuccess()) {
        @for (group of relationshipGroups() | keyvalue; track group.key) {
          <h4 class="my-2 text-xs font-semibold">
            {{ t('relationshipTypes.' + group.key) }}
          </h4>

          <simple-issue-list [issues]="group.value" />
        } @empty {
          <p class="eamx-text-muted">{{ t('noRelationships') }}</p>
        }
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueRelationships {
  private readonly store = inject(ViewIssueStore);

  protected readonly issueQuery = this.store.issueQuery;
  protected readonly relationshipsQuery = this.store.issueRelationshipsQuery;
  protected readonly relationshipGroups = computed(() => {
    const relationships = this.relationshipsQuery.data()?.data ?? [];
    const grouped = relationships.reduce(
      (acc, relationship) => {
        const type = relationship.type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(relationship.targetIssue);
        return acc;
      },
      {} as Record<IssueRelationshipType, IssueDto[]>
    );
    return grouped;
  });
}
