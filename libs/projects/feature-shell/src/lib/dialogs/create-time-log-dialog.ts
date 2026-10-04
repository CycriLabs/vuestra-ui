import { Component, inject, signal, type Signal } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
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
import { FormFieldImports } from '@eam-js/components/form-field';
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
      (submit)="onCreate($event)"
    >
      <div eamx-dialog-title icon="timer">{{ t('dialogTitle') }}</div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-form-field class="w-full">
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

          <eamx-form-field class="w-full">
            <label eamx-label for="description">{{ t('description') }}</label>
            <input
              eamxInput
              id="description"
              type="text"
              [formField]="form.description"
            />
            <eamx-hint>{{ t('descriptionHint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamx-label for="start-time">{{ t('startTime') }}</label>

            <input
              eamxInput
              [formField]="form.startTime"
              [matTimepicker]="startTimePicker"
            />
            <mat-timepicker #startTimePicker />
          </eamx-form-field>

          <eamx-form-field class="w-full">
            <label eamx-label for="end-time">{{ t('endTime') }}</label>

            <input
              eamxInput
              [formField]="form.endTime"
              [matTimepicker]="endTimePicker"
            />
            <mat-timepicker #endTimePicker />
          </eamx-form-field>
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          tabIndex="-1"
          type="button"
          variant="outline"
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
  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.issue);
    required(schemaPath.startTime);
    required(schemaPath.endTime);
  });

  protected readonly mutation = injectMutation(() =>
    this.repository.createTimeLog()
  );
  protected readonly error = this.mutation.error;
  protected readonly loading: Signal<boolean> = this.mutation.isPending;

  // TODO move
  private readonly issuesApiService = inject(IssuesApiService);
  protected readonly issueLoader: DataLoader<IssueDto> = params =>
    this.issuesApiService.read(params);

  onCreate(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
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
      return;
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
