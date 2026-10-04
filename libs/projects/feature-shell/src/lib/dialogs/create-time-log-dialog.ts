import { Component, inject, signal, type Signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';
import { CreateTimeLogDto } from '@eam-js/time-logs/api';
import { TimeLogsRepository } from '@eam-js/time-logs/data-access';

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
    MatTimepickerModule,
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
      <div eamx-dialog-title icon="timer">{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2 pt-2" eamx-dialog-content>
        @if (error(); as error) {
          <eamx-api-error-box [mutation]="mutation" />
        }

        <eamx-form-field>
          <label eamxLabel for="issue">{{ t('issue') }}</label>
          <eamx-collection-select
            bindLabel="title"
            filterProperty="title"
            id="issue"
            orderByProperty="title"
            [dataLoader]="issueLoader"
            [formField]="form.issue"
            [placeholder]="t('issue')"
          />
        </eamx-form-field>

        <eamx-form-field>
          <label eamx-label for="description">{{ t('description') }}</label>
          <input
            eamxInput
            id="description"
            type="text"
            [formField]="form.description"
          />
          <eamx-hint>{{ t('descriptionHint') }}</eamx-hint>
        </eamx-form-field>

        <eamx-form-field>
          <label eamx-label for="start-time">{{ t('startTime') }}</label>

          <input
            eamxInput
            id="start-time"
            [formField]="form.startTime"
            [matTimepicker]="startTimePicker"
          />
          <mat-timepicker #startTimePicker />
        </eamx-form-field>

        <eamx-form-field>
          <label eamx-label for="end-time">{{ t('endTime') }}</label>

          <input
            eamxInput
            id="end-time"
            [formField]="form.endTime"
            [matTimepicker]="endTimePicker"
          />
          <mat-timepicker #endTimePicker />
        </eamx-form-field>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="loading()"
          [loading]="loading()"
        >
          <eamx-icon>add</eamx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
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
