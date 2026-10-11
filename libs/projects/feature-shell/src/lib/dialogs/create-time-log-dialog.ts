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

          <input
            id="start-time"
            vxInput
            [formField]="form.startTime"
            [matTimepicker]="startTimePicker"
          />
          <mat-timepicker #startTimePicker />
        </vx-form-field>

        <vx-form-field>
          <label for="end-time" vx-label>{{ t('endTime') }}</label>

          <input
            id="end-time"
            vxInput
            [formField]="form.endTime"
            [matTimepicker]="endTimePicker"
          />
          <mat-timepicker #endTimePicker />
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
