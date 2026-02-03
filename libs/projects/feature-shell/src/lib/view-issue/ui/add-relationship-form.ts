import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
} from '@angular/core';
import {
  form,
  required,
  FormField as SignalFormField,
  submit,
} from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { SelectComponent } from '@eam-js/components/select';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreateIssueRelationshipDto,
  IssueDto,
  IssueRelationshipType,
  IssueRelationshipTypeMapping,
} from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';

export interface UiBtxRequest<T> {
  payload: T;
  callback?: (value: void | PromiseLike<void>) => void;
}

@Component({
  selector: 'add-relationship-form',
  imports: [
    SignalFormField,
    TranslocoDirective,
    Button,
    CollectionSelectComponent,
    LoadingButtonDirective,
    SelectComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <form (submit)="onExecuteAdd($event)">
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <eamx-select
              bindValue="value"
              class="w-48"
              [formField]="relationshipForm.type"
              [items]="typeOptions"
              [placeholder]="t('type')"
            />

            <eamx-collection-select
              bindLabel="title"
              class="grow"
              filterProperty="title"
              orderByProperty="title"
              [dataLoader]="issueLoader"
              [formField]="relationshipForm.issue"
              [placeholder]="t('selectIssue')"
            />
          </div>

          <div class="flex justify-end gap-2">
            <button
              eamx-button
              type="reset"
              variant="secondary"
              (click)="onCancelAdd()"
            >
              {{ t('cancel') }}
            </button>

            <button
              eamx-button
              type="submit"
              [disabled]="
                relationshipForm().invalid() || relationshipForm().submitting()
              "
              [loading]="
                relationshipForm().valid() && relationshipForm().submitting()
              "
              (click)="onExecuteAdd($event)"
            >
              {{ t('addRelationship') }}
            </button>
          </div>
        </div>
      </form>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    type: IssueRelationshipType[] | null;
    issue: IssueDto | null;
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

  protected onExecuteAdd(event: Event) {
    event.preventDefault();

    submit(this.relationshipForm, async f => {
      const value = f().value();

      const promise = new Promise<void>(resolve => {
        this.executeAdd.emit({
          payload: {
            type: value.type![0],
            targetIssueId: value.issue!.id,
          },
          callback: resolve,
        });
      });

      try {
        const result = await promise;
        console.log('Add relationship success');

        return result;
      } catch {
        console.log('Add relationship failed');
        return;
      }
    });
  }

  protected onCancelAdd() {
    this.cancelAdd.emit();
  }
}
