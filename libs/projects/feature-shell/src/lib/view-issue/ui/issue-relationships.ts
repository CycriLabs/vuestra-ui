import { KeyValuePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Field, form, required } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { Icon } from '@eam-js/components/icon';
import { SelectComponent } from '@eam-js/components/select';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  IssueDto,
  IssueRelationshipType,
  IssueRelationshipTypeMapping,
} from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';
import { ViewIssueStore } from '../view-issue-store';
import { SimpleIssueList } from './simple-issue-list';

@Component({
  selector: 'issue-relationships',
  imports: [
    Field,
    KeyValuePipe,
    TranslocoDirective,
    Button,
    CollectionSelectComponent,
    Icon,
    SelectComponent,
    SimpleIssueList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <div class="flex items-center justify-between">
        <h3 class="text-xl font-bold">{{ t('relationships') }}</h3>

        <button eamx-button variant="none" (click)="onAddRelationship()">
          <eamx-icon>add</eamx-icon>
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
                eamx-button
                size="icon-xs"
                variant="none"
                (click)="onRemoveRelationship(issue, $event)"
              >
                <eamx-icon size="s">delete</eamx-icon>
              </button>
            </ng-template>
          </simple-issue-list>
        } @empty {
          @if (showAddRelationship() === false) {
            <button eamx-button variant="none" (click)="onAddRelationship()">
              {{ t('noRelationships') }}
            </button>
          }
        }

        @if (showAddRelationship()) {
          <form>
            <div class="flex flex-col gap-2">
              <div class="flex gap-2">
                <eamx-select
                  bindValue="value"
                  class="w-48"
                  [field]="relationshipForm.type"
                  [items]="typeOptions"
                  [placeholder]="t('type')"
                />

                <eamx-collection-select
                  bindLabel="title"
                  class="grow"
                  filterProperty="title"
                  orderByProperty="title"
                  [dataLoader]="issueLoader"
                  [field]="relationshipForm.issue"
                  [placeholder]="t('selectIssue')"
                />
              </div>

              <div class="flex justify-end gap-2">
                <button
                  eamx-button
                  type="submit"
                  (click)="onExecuteAdd($event)"
                >
                  {{ t('addRelationship') }}
                </button>

                <button
                  eamx-button
                  type="reset"
                  variant="secondary"
                  (click)="onCancelAdd()"
                >
                  {{ t('cancel') }}
                </button>
              </div>
            </div>
          </form>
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

  protected readonly showAddRelationship = signal(false);

  protected readonly typeOptions = Object.entries(
    IssueRelationshipTypeMapping
  ).map(([value, label]) => ({ value, label: translate(label) }));

  // TODO move
  private readonly issuesApiService = inject(IssuesApiService);
  protected readonly issueLoader: DataLoader<IssueDto> = params =>
    this.issuesApiService.read(params);

  // new relationship form
  protected readonly relationshipModel = signal<{
    type: IssueRelationshipType[] | null;
    issue: IssueDto[] | null;
  }>({
    type: null,
    issue: null,
  });
  protected readonly relationshipForm = form(
    this.relationshipModel,
    schemaPath => {
      required(schemaPath.type, {
        message: 'issueRelationshipTypeRequired',
      });
      required(schemaPath.issue, {
        message: 'issueRequired',
      });
    }
  );

  protected onAddRelationship() {
    this.showAddRelationship.set(true);
  }

  protected onExecuteAdd(event: Event) {
    event.preventDefault();

    if (!this.relationshipForm().valid()) {
      this.relationshipForm().markAsTouched();
      return;
    }

    this.store.addIssueRelationshipsMutation.mutate(
      {
        payload: {
          type: this.relationshipModel().type![0],
          targetIssueId: this.relationshipModel().issue![0].id,
        },
      },
      {
        onSuccess: () => {
          this.relationshipForm().reset({
            type: null,
            issue: null,
          });
          this.showAddRelationship.set(false);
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
