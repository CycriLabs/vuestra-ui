import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  type Signal,
} from '@angular/core';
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
      <div vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <vx-api-error-box [mutation]="mutation" />
          }

          <vx-collection-select
            bindLabel="title"
            filterProperty="title"
            orderByProperty="title"
            [dataLoader]="issueLoader"
            [formField]="form.issue"
            [placeholder]="t('issue')"
          />

          <vx-form-field class="w-full">
            <label for="description" vx-label>{{ t('description') }}</label>
            <input
              id="description"
              type="text"
              vxInput
              [formField]="form.description"
            />
            <vx-hint>{{ t('descriptionHint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="start-time" vx-label>{{ t('startTime') }}</label>

            <input
              vxInput
              [formField]="form.startTime"
              [matTimepicker]="startTimePicker"
            />
            <mat-timepicker #startTimePicker />
          </vx-form-field>

          <vx-form-field class="w-full">
            <label for="end-time" vx-label>{{ t('endTime') }}</label>

            <input
              vxInput
              [formField]="form.endTime"
              [matTimepicker]="endTimePicker"
            />
            <mat-timepicker #endTimePicker />
          </vx-form-field>
        </div>
      </div>

      <div vx-dialog-actions>
        <button
          tabIndex="-1"
          type="button"
          variant="outline"
          vx-button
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
  changeDetection: ChangeDetectionStrategy.OnPush,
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
