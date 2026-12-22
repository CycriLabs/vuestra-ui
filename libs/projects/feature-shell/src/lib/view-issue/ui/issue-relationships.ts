import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreateIssueRelationshipDto } from '@vuestra/projects/api';
import { ViewIssueStore } from '../view-issue-store';
import { AddRelationshipForm, UiBtxRequest } from './add-relationship-form';
import { RelatedIssueRow, RelatedIssueTable } from './related-issue-table';

/**
 * The relationships of the shown issue as a card: a table with the type of
 * each relationship and a form to link another issue.
 */
@Component({
  selector: 'issue-relationships',
  imports: [
    TranslocoDirective,
    Button,
    CardImports,
    Icon,
    AddRelationshipForm,
    RelatedIssueTable,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card-header>
        <vx-card-title>{{ t('relationships') }}</vx-card-title>
        @if (canEdit()) {
          <button
            size="sm"
            variant="outline"
            vx-button
            [disabled]="showAddRelationship()"
            (click)="onAddRelationship()"
          >
            <vx-icon size="s">link</vx-icon>
            {{ t('linkIssue') }}
          </button>
        }
      </vx-card-header>
      @if (showAddRelationship()) {
        <vx-card-content>
          <add-relationship-form
            (cancelAdd)="onCancelAdd()"
            (executeAdd)="onExecuteAdd($event)"
          />
        </vx-card-content>
      }
      @if (rows().length > 0) {
        <related-issue-table
          [removable]="canEdit()"
          [rows]="rows()"
          (remove)="onRemoveRelationship($event)"
        />
      } @else if (relationshipsQuery.isSuccess() && !showAddRelationship()) {
        <vx-card-content class="text-muted-foreground text-sm">
          {{ t('noRelationships') }}
        </vx-card-content>
      }
    </vx-card>
  `,
})
export class IssueRelationships {
  private readonly store = inject(ViewIssueStore);

  protected readonly canEdit = this.store.canEdit;
  protected readonly issueQuery = this.store.issueQuery;
  protected readonly relationshipsQuery = this.store.issueRelationshipsQuery;
  protected readonly rows = computed<RelatedIssueRow[]>(() =>
    (this.relationshipsQuery.data()?.data ?? []).map(relationship => ({
      id: relationship.id,
      issue: relationship.targetIssue,
      relation: `projects.secViewIssue.relationshipTypes.${relationship.type}`,
    }))
  );

  protected readonly showAddRelationship = signal(false);

  protected onAddRelationship() {
    this.showAddRelationship.set(true);
  }

  protected onExecuteAdd(request: UiBtxRequest<CreateIssueRelationshipDto>) {
    this.store.addIssueRelationshipsMutation.mutate(
      { payload: request.payload },
      {
        onSuccess: () => {
          if (request.successCallback) {
            request.successCallback();
          }
          this.showAddRelationship.set(false);
        },
        onError: error => {
          if (request.errorCallback) {
            request.errorCallback(error);
          }
        },
      }
    );
  }

  protected onCancelAdd() {
    this.showAddRelationship.set(false);
  }

  protected onRemoveRelationship(row: RelatedIssueRow) {
    this.store.removeIssueRelationshipsMutation.mutate({
      payload: { relationshipId: row.id },
    });
  }
}
