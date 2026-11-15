import { Component, inject, signal } from '@angular/core';
import { apply, FieldTree, form, FormRoot } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { BatchExecution, BatchJob } from '@vuestra/batches/api';
import { BatchJobsApiService } from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { focusFirstInvalidField } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { PropertyValues } from '@vuestra/properties/api';
import { PropertyForm } from '@vuestra/properties/ui';
import { lastValueFrom } from 'rxjs';
import {
  batchParametersSchema,
  createParameterValues,
  toParameterServerErrors,
  toParameterValues,
} from '../parameters';

export interface BatchStartDialogData {
  job: BatchJob;
}

/**
 * Starts a job manually with the parameters that can be changed for manual
 * executions, pre-filled with their defaults; the others keep their
 * defaults. Closes with the started execution.
 */
@Component({
  selector: 'batch-start-dialog',
  imports: [
    Button,
    DialogImports,
    FormRoot,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    PropertyForm,
    TranslocoDirective,
  ],
  template: `
    <form *transloco="let t; prefix: 'batches.sec-start'" [formRoot]="form">
      <div icon="play_arrow" vx-dialog-title>
        {{ t('title', { job: job.displayName }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <vx-notification-box type="error">{{
              error()
            }}</vx-notification-box>
          }
          @if (job.description) {
            <p class="text-muted-foreground text-sm">{{ job.description }}</p>
          }
          @if (parameters.length > 0) {
            <property-form
              idPrefix="batch-start"
              [definitions]="parameters"
              [field]="form.parameters"
            />
            @if (fixedParameters > 0) {
              <span class="text-muted-foreground text-xs">
                {{ t('fixed-parameters', { count: fixedParameters }) }}
              </span>
            }
          } @else {
            <p class="text-sm">{{ t('no-parameters') }}</p>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>play_arrow</vx-icon>
          {{ t('start') }}
        </button>
      </div>
    </form>
  `,
})
export class BatchStartDialog {
  private readonly service = inject(BatchJobsApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<BatchExecution | null>>(DialogRef);
  private readonly data = inject<BatchStartDialogData>(DIALOG_DATA);

  protected readonly job = this.data.job;
  protected readonly parameters = this.job.parameters.filter(
    parameter => parameter.manuallyChangeable
  );
  protected readonly fixedParameters =
    this.job.parameters.length - this.parameters.length;

  readonly error = signal('');

  private readonly model = signal({
    parameters: createParameterValues(this.parameters),
  });

  protected readonly form = form(
    this.model,
    path => apply(path.parameters, batchParametersSchema(this.parameters)),
    {
      submission: {
        action: async f => {
          this.error.set('');
          try {
            const execution = await lastValueFrom(
              this.service.start(
                this.job.jobName,
                createPayload({
                  parameters: toParameterValues(
                    this.parameters,
                    f().value().parameters
                  ),
                })
              )
            );
            this.dialogRef.close(execution);
            return undefined;
          } catch (err: unknown) {
            return this.serverErrors(err as ApiError, f.parameters);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  /**
   * Shows the errors about a parameter at its control, the others (e.g. that
   * the job is running already) above the form.
   */
  private serverErrors(error: ApiError, fields: FieldTree<PropertyValues>) {
    const errors = toParameterServerErrors(
      error,
      this.parameters,
      (key, params) => this.transloco.translate(key, params)
    );
    const general = errors.filter(({ key }) => !key);
    this.error.set(general.map(({ message }) => message).join(' '));
    return errors
      .filter(({ key }) => !!key)
      .map(({ key, message }) => ({
        kind: 'server',
        message,
        fieldTree: (fields as unknown as Record<string, FieldTree<unknown>>)[
          key as string
        ],
      }));
  }
}
