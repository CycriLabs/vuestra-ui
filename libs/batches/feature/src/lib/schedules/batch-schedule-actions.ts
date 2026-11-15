import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BatchExecution, BatchSchedule } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { batchErrorMessage } from '../shared';

const I18N = 'batches.sec-schedule-actions';

/**
 * Enables, disables, executes and deletes schedules, reports the outcome
 * and refreshes the views of the schedules, jobs and executions. Executing
 * and deleting ask first. Provide it in the component that offers the
 * actions.
 */
@Injectable()
export class BatchScheduleActions {
  private readonly router = inject(Router);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchSchedulesApiService);

  readonly toggleMutation = injectMutation(() => ({
    mutationFn: (schedule: BatchSchedule) =>
      lastValueFrom(
        schedule.enabled
          ? this.service.disable(schedule.id)
          : this.service.enable(schedule.id)
      ),
    onSuccess: (changed: BatchSchedule) => {
      this.toastService.success({
        message: `${I18N}.${changed.enabled ? 'enabled' : 'disabled'}`,
        params: { schedule: changed.name },
      });
      this.changed();
    },
    onError: (error: ApiError, schedule: BatchSchedule) =>
      this.toastService.error({
        title: `${I18N}.errors.${schedule.enabled ? 'disable' : 'enable'}`,
        message: this.errorMessage(error),
      }),
  }));

  readonly executeMutation = injectMutation(() => ({
    mutationFn: (schedule: BatchSchedule) =>
      lastValueFrom(this.service.execute(schedule.id)),
    onSuccess: (execution: BatchExecution, schedule: BatchSchedule) => {
      this.toastService.success({
        message: `${I18N}.executed`,
        params: { id: execution.executionId, schedule: schedule.name },
        action: {
          label: `${I18N}.show-execution`,
          run: () =>
            this.router.navigate([
              '/batches',
              'executions',
              execution.executionId,
            ]),
        },
      });
      this.changed();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.execute`,
        message: this.errorMessage(error),
      }),
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (schedule: BatchSchedule) =>
      lastValueFrom(this.service.delete(schedule.id)),
    onSuccess: (_: void, schedule: BatchSchedule) => {
      this.toastService.success({
        message: `${I18N}.deleted`,
        params: { schedule: schedule.name },
      });
      // the lists only: the deleted schedule itself is not found any more
      this.changed([...BATCHES_KEYS.schedules(), 'list']);
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.delete`,
        message: this.errorMessage(error),
      }),
  }));

  /** Disables an enabled schedule and enables a disabled one. */
  toggle(schedule: BatchSchedule) {
    this.toggleMutation.mutate(schedule);
  }

  /** Executes the job of a schedule with its parameters right away. */
  execute(schedule: BatchSchedule) {
    this.confirmationService
      .open({
        title: `${I18N}.execute-title`,
        message: `${I18N}.execute-message`,
        params: { schedule: schedule.name, job: schedule.jobDisplayName },
      })
      .pipe(truthy())
      .subscribe(() => this.executeMutation.mutate(schedule));
  }

  /** Deletes a schedule; `deleted` runs once it is gone. */
  delete(schedule: BatchSchedule, deleted?: () => void) {
    this.confirmationService
      .open({
        title: `${I18N}.delete-title`,
        message: `${I18N}.delete-message`,
        params: { schedule: schedule.name, job: schedule.jobDisplayName },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(schedule, { onSuccess: () => deleted?.() })
      );
  }

  private changed(schedules: readonly unknown[] = BATCHES_KEYS.schedules()) {
    this.queryClient.invalidateQueries({ queryKey: schedules });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
  }

  private errorMessage(error: ApiError): string {
    return batchErrorMessage(error, {
      unreachable: this.transloco.translate('batches.errors.unreachable'),
      notFound: this.transloco.translate(`${I18N}.errors.not-found`),
    });
  }
}
