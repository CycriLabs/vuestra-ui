import { inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { BatchExecution, BatchJob } from '@vuestra/batches/api';
import { BATCHES_KEYS } from '@vuestra/batches/data-access';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { truthy } from '@vuestra/utilities/rxjs';
import { BatchStartDialog, BatchStartDialogData } from './batch-start-dialog';

/**
 * Starts a job through the start dialog, reports the started execution with
 * a link to it and refreshes the jobs and executions. Provide it in the
 * component that offers the start.
 */
@Injectable()
export class BatchJobStarter {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);

  start(job: BatchJob) {
    this.dialogService
      .open<BatchExecution | null, BatchStartDialogData>(BatchStartDialog, {
        data: { job },
        width: '560px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(execution => this.started(job, execution));
  }

  private started(job: BatchJob, execution: BatchExecution) {
    this.toastService.success({
      message: 'batches.sec-start.started',
      params: { id: execution.executionId, job: job.displayName },
      action: {
        label: 'batches.sec-start.show-execution',
        run: () =>
          this.router.navigate([
            '/batches',
            'executions',
            execution.executionId,
          ]),
      },
    });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
  }
}
