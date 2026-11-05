import { Component, inject, signal, type Signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { injectMutation } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto } from '@vuestra/projects/api';
import { IssuesApiService } from '@vuestra/projects/data-access';
import { CreateTimeLogDto } from '@vuestra/time-logs/api';
import { TimeLogsRepository } from '@vuestra/time-logs/data-access';

export interface CreateTimeLogDialogData {
  issue?: IssueDto;
}

interface CreateTimeLogFormModel {
  issue: IssueDto | null;
  description: string;
  startTime: Date | null;
  endTime: Date | null;
}

@Component({
  selector: 'create-time-log-dialog',
  imports: [
    FormField,
    FormRoot,
    DatePicker,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.createTimeLogDialog'"
      [formRoot]="form"
    >
      <div icon="timer" vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2 pt-2" vx-dialog-content>
        @if (error(); as error) {
          <vx-api-error-box [mutation]="mutation" />
        }

        <vx-form-field>
          <label for="issue" vxLabel>{{ t('issue') }}</label>
          <vx-collection-select
            bindLabel="title"
            filterProperty="title"
            id="issue"
            orderByProperty="title"
            [dataLoader]="issueLoader"
            [formField]="form.issue"
            [placeholder]="t('issue')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="description" vx-label>{{ t('description') }}</label>
          <input
            id="description"
            type="text"
            vxInput
            [formField]="form.description"
          />
          <vx-hint>{{ t('descriptionHint') }}</vx-hint>
        </vx-form-field>

        <vx-form-field>
          <label for="start-time" vx-label>{{ t('startTime') }}</label>

          <vx-date-picker
            id="start-time"
            mode="time"
            [formField]="form.startTime"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="end-time" vx-label>{{ t('endTime') }}</label>

          <vx-date-picker
            id="end-time"
            mode="time"
            [formField]="form.endTime"
          />
        </vx-form-field>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="loading()"
          [loading]="loading()"
        >
          <vx-icon>add</vx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateTimeLogDialog {
  private readonly repository = inject(TimeLogsRepository);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateTimeLogDialogData>(DIALOG_DATA);

  protected readonly model = signal<CreateTimeLogFormModel>({
    issue: this.data.issue || null,
    description: '',
    startTime: null,
    endTime: null,
  });
  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.issue);
      required(schemaPath.startTime);
      required(schemaPath.endTime);
    },

    {
      submission: {
        action: async f => {
          const formValue = f().value();
          if (!formValue.issue || !formValue.startTime || !formValue.endTime) {
            return;
          }

          const payload: CreateTimeLogDto = {
            businessIdentifier: formValue.issue.businessId,
            businessType: 'ISSUE',
            businessModule: 'PROJECTS',
            description: formValue.description,
            startTime: formValue.startTime!.toISOString(),
            endTime: formValue.endTime!.toISOString(),
          };
          await this.mutation.mutateAsync(
            { payload },
            {
              onSuccess: () => this.dialogRef.close(true),
            }
          );
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly mutation = injectMutation(() =>
    this.repository.createTimeLog()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading: Signal<boolean> = this.mutation.isPending;

  // TODO move
  private readonly issuesApiService = inject(IssuesApiService);
  protected readonly issueLoader: DataLoader<IssueDto> = params =>
    this.issuesApiService.read(params);

  onCancel() {
    this.dialogRef.close(false);
  }
}
