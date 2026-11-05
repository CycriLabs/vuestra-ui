import { KeyValuePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  CreateIssueRelationshipDto,
  IssueDto,
  IssueRelationshipType,
} from '@vuestra/projects/api';
import { ViewIssueStore } from '../view-issue-store';
import { AddRelationshipForm, UiBtxRequest } from './add-relationship-form';
import { SimpleIssueList } from './simple-issue-list';

@Component({
  selector: 'issue-relationships',
  imports: [
    KeyValuePipe,
    TranslocoDirective,
    Button,
    Icon,
    SimpleIssueList,
    AddRelationshipForm,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <div class="flex items-center justify-between">
        <h3 class="text-xl font-bold">{{ t('relationships') }}</h3>

        <button
          variant="none"
          vx-button
          [attr.aria-label]="t('addRelationship')"
          (click)="onAddRelationship()"
        >
          <vx-icon>add</vx-icon>
        </button>
      </div>

      @if (relationshipsQuery.isSuccess()) {
        @for (group of relationshipGroups() | keyvalue; track group.key) {
          <h4 class="my-2 text-xs font-semibold">
            {{ t('relationshipTypes.' + group.key) }}
          </h4>

          <simple-issue-list [issues]="group.value">
            <ng-template #actions let-issue>
              <button
                size="icon-xs"
                variant="none"
                vx-button
                [attr.aria-label]="t('removeRelationship')"
                (click)="onRemoveRelationship(issue, $event)"
              >
                <vx-icon size="s">delete</vx-icon>
              </button>
            </ng-template>
          </simple-issue-list>
        } @empty {
          @if (showAddRelationship() === false) {
            <button variant="none" vx-button (click)="onAddRelationship()">
              {{ t('noRelationships') }}
            </button>
          }
        }

        @if (showAddRelationship()) {
          <add-relationship-form
            (cancelAdd)="onCancelAdd()"
            (executeAdd)="onExecuteAdd($event)"
          />
        }
      }
    </ng-container>
  `,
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

  protected onRemoveRelationship(issue: IssueDto, event: Event) {
    event.stopPropagation();
    event.preventDefault();

    const relationships = this.relationshipsQuery.data()?.data ?? [];
    const relationship = relationships.find(r => r.targetIssue.id === issue.id);
    if (relationship) {
      this.store.removeIssueRelationshipsMutation.mutate({
        payload: { relationshipId: relationship.id },
      });
    }
  }
}
