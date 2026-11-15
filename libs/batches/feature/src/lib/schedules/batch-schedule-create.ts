import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BatchSchedule } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchJobsApiService,
} from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { FeatureShellTitle } from '@vuestra/components/feature-shell-container';
import { FormFieldImports } from '@vuestra/components/form-field';
import { NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { ToastService } from '@vuestra/components/toast';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { batchErrorMessage } from '../shared';
import { BatchScheduleForm } from './batch-schedule-form';
import { SCHEDULES_PARAMS } from './batch-schedules-overview';

/**
 * Creates a schedule for the job chosen first; the job can be given in the
 * URL, e.g. by the job detail. Opens the schedule once it is created.
 */
@Component({
  selector: 'batch-schedule-create',
  imports: [
    BatchScheduleForm,
    Button,
    CardImports,
    FeatureShellTitle,
    FormFieldImports,
    NotificationBox,
    Select,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedule-form'">
      <span *vxShellTitle>{{ t('new-title') }}</span>

      @if (error(); as error) {
        <vx-notification-box type="error">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grow">{{ t('errors.load-jobs', { error }) }}</span>
            <button size="sm" variant="outline" vx-button (click)="reload()">
              {{ t('retry') }}
            </button>
          </div>
        </vx-notification-box>
      } @else {
        <vx-card>
          <vx-card-content class="flex flex-col gap-6">
            <vx-form-field class="max-w-xl">
              <label for="batch-schedule-job" vxLabel>{{ t('job') }}</label>
              <vx-select
                bindLabel="displayName"
                bindValue="jobName"
                id="batch-schedule-job"
                [ariaLabel]="t('job')"
                [clearable]="false"
                [items]="jobs()"
                [loading]="jobsQuery.isLoading()"
                [placeholder]="t('choose-job')"
                [value]="jobName()"
                (valueChange)="onJob($event)"
              />
              @if (job()?.description; as description) {
                <vx-hint>{{ description }}</vx-hint>
              }
            </vx-form-field>
            <!-- created again for another job, as its rules depend on it -->
            @for (job of selectedJob(); track job.jobName) {
              <batch-schedule-form
                [job]="job"
                (cancelled)="cancel()"
                (saved)="created($event)"
              />
            }
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
})
export class BatchScheduleCreate {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly jobsService = inject(BatchJobsApiService);

  private readonly jobParam = linkedQueryParam<string | null>(
    SCHEDULES_PARAMS.job
  );
  protected readonly jobName = computed(() => this.jobParam() || null);

  protected readonly jobsQuery = injectQuery(() => ({
    queryKey: BATCHES_KEYS.jobs(),
    queryFn: () => lastValueFrom(this.jobsService.read()),
  }));
  protected readonly jobs = computed(() => this.jobsQuery.data()?.data ?? []);
  protected readonly job = computed(() =>
    this.jobs().find(job => job.jobName === this.jobName())
  );
  protected readonly selectedJob = computed(() => {
    const job = this.job();
    return job ? [job] : [];
  });

  protected readonly error = computed(() => {
    const error = this.jobsQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  protected onJob(jobName: unknown) {
    this.jobParam.set((jobName as string | null) || null);
  }

  protected reload() {
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
  }

  protected cancel() {
    this.router.navigate(['/batches', 'schedules'], {
      queryParams: { job: this.jobName() },
    });
  }

  protected created(schedule: BatchSchedule) {
    this.toastService.success({
      message: 'batches.sec-schedule-form.created',
      params: { schedule: schedule.name },
    });
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
    this.router.navigate(['/batches', 'schedules', schedule.id], {
      replaceUrl: true,
    });
  }
}
