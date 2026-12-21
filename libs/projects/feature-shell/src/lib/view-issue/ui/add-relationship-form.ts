import { Component, inject, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  CreateIssueRelationshipDto,
  IssueDto,
  IssueRelationshipType,
  IssueRelationshipTypeMapping,
} from '@vuestra/projects/api';
import { IssuesApiService } from '@vuestra/projects/data-access';
import { IssueKey } from '@vuestra/projects/ui';

export interface UiBtxRequest<T> {
  payload: T;
  successCallback?: (value: void | PromiseLike<void>) => void;
  errorCallback?: (reason?: any) => void;
}

@Component({
  selector: 'add-relationship-form',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    CollectionSelectComponent,
    LoadingButtonDirective,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    IssueKey,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <form [formRoot]="relationshipForm">
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <vx-select
              bindValue="value"
              class="w-48"
              [formField]="relationshipForm.type"
              [items]="typeOptions"
              [placeholder]="t('type')"
            />

            <vx-collection-select
              bindLabel="title"
              class="grow"
              filterProperty="title"
              orderByProperty="title"
              [dataLoader]="issueLoader"
              [formField]="relationshipForm.issue"
              [placeholder]="t('selectIssue')"
            >
              <ng-template let-item vxSelectLabel>
                <span class="flex min-w-0 items-center gap-2">
                  <issue-key plain [issue]="item" />
                  <span class="truncate">{{ item.title }}</span>
                </span>
              </ng-template>
              <ng-template let-item vxSelectOption>
                <span class="flex min-w-0 items-center gap-2">
                  <issue-key plain [issue]="item" />
                  <span class="truncate">{{ item.title }}</span>
                </span>
              </ng-template>
            </vx-collection-select>
          </div>

          <div class="flex justify-end gap-2">
            <button
              type="reset"
              variant="secondary"
              vx-button
              (click)="onCancelAdd()"
            >
              {{ t('cancel') }}
            </button>

            <button
              type="submit"
              vx-button
              [disabled]="relationshipForm().submitting()"
              [loading]="relationshipForm().submitting()"
            >
              {{ t('addRelationship') }}
            </button>
          </div>
        </div>
      </form>
    </ng-container>
  `,
})
export class AddRelationshipForm {
  readonly executeAdd = output<UiBtxRequest<CreateIssueRelationshipDto>>();
  readonly cancelAdd = output<void>();

  // TODO move
  private readonly issuesApiService = inject(IssuesApiService);
  protected readonly issueLoader: DataLoader<IssueDto> = params =>
    this.issuesApiService.read(params);

  protected readonly typeOptions = Object.entries(
    IssueRelationshipTypeMapping
  ).map(([value, label]) => ({ value, label: translate(label) }));

  protected readonly relationshipModel = signal<{
    type: IssueRelationshipType;
    issue: IssueDto | null;
  }>({
    type: 'BLOCKS',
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
    },
    {
      submission: {
        action: async f => {
          const value = f().value();
          const promise = new Promise<void>((resolve, reject) => {
            this.executeAdd.emit({
              payload: {
                type: value.type,
                targetIssueId: value.issue!.id,
              },
              successCallback: resolve,
              errorCallback: reject,
            });
          });

          try {
            const result = await promise;
            return result;
          } catch (error: unknown) {
            return { kind: 'serverError', message: (error as Error).message };
          }
        },
        onInvalid: f => {
          const firstError = f().errorSummary()[0];
          firstError?.fieldTree().focusBoundControl();
        },
      },
    }
  );

  protected onCancelAdd() {
    this.cancelAdd.emit();
  }
}
