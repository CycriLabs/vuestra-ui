import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BatchExecution } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchExecutionsApiService,
} from '@vuestra/batches/data-access';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { batchErrorMessage } from '../shared';

const I18N = 'batches.sec-execution-actions';

/**
 * Stops and restarts executions after a confirmation, reports the outcome
 * and refreshes the views of the executions and jobs. A restart opens the
 * new execution. Provide it in the component that offers the actions.
 */
@Injectable()
export class BatchExecutionActions {
  private readonly router = inject(Router);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchExecutionsApiService);

  readonly stopMutation = injectMutation(() => ({
    mutationFn: (execution: BatchExecution) =>
      lastValueFrom(this.service.stop(execution.executionId)),
    onSuccess: (_: void, execution: BatchExecution) => {
      this.toastService.success({
        message: `${I18N}.stop-requested`,
        params: { id: execution.executionId },
      });
      this.changed();
    },
    onError: (error: ApiError) => {
      this.toastService.error({
        title: `${I18N}.errors.stop`,
        message: this.errorMessage(error),
      });
      // it may have finished in the meantime
      this.changed();
    },
  }));

  readonly restartMutation = injectMutation(() => ({
    mutationFn: (execution: BatchExecution) =>
      lastValueFrom(this.service.restart(execution.executionId)),
    onSuccess: (restarted: BatchExecution) => {
      this.toastService.success({
        message: `${I18N}.restarted`,
        params: { id: restarted.executionId },
      });
      this.changed();
      this.router.navigate(['/batches', 'executions', restarted.executionId]);
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.restart`,
        message: this.errorMessage(error),
      }),
  }));

  stop(execution: BatchExecution) {
    this.confirmationService
      .open({
        title: `${I18N}.stop-title`,
        message: `${I18N}.stop-message`,
        params: { id: execution.executionId, job: execution.jobDisplayName },
      })
      .pipe(truthy())
      .subscribe(() => this.stopMutation.mutate(execution));
  }

  restart(execution: BatchExecution) {
    this.confirmationService
      .open({
        title: `${I18N}.restart-title`,
        message: `${I18N}.restart-message`,
        params: { id: execution.executionId, job: execution.jobDisplayName },
      })
      .pipe(truthy())
      .subscribe(() => this.restartMutation.mutate(execution));
  }

  private changed() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
  }

  private errorMessage(error: ApiError): string {
    return batchErrorMessage(error, {
      unreachable: this.transloco.translate('batches.errors.unreachable'),
      notFound: this.transloco.translate(`${I18N}.errors.not-found`),
    });
  }
}
