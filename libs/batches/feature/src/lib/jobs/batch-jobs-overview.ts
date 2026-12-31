import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BatchJob } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchJobsApiService,
} from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { NotificationBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { DurationPipe } from '@vuestra/core/l10n';
import { lastValueFrom } from 'rxjs';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchJobStarter } from '../start/batch-job-starter';

const I18N = 'batches.sec-jobs';

/**
 * The batch jobs of the catalog with their schedules, last and next
 * execution. Read again while a last execution is running.
 */
@Component({
  selector: 'batch-jobs-overview',
  imports: [
    DurationPipe,
    BatchStatusTag,
    Button,
    CardImports,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    FeatureShellActions,
    Icon,
    MenuImports,
    NotificationBox,
    RouterLink,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-jobs'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="jobsQuery.isFetching()"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (error(); as error) {
        <vx-notification-box type="error">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grow">{{ t('errors.load', { error }) }}</span>
            <button size="sm" variant="outline" vx-button (click)="reload()">
              {{ t('retry') }}
            </button>
          </div>
        </vx-notification-box>
      } @else {
        <vx-card flush>
          <vx-data-table
            [columns]="columns"
            [data]="jobs()"
            [emptyLabel]="I18N + '.no-jobs'"
            [loading]="jobsQuery.isLoading()"
            [loadingLabel]="I18N + '.loading'"
            [paginate]="false"
            [rowId]="rowId"
          >
            <ng-template let-job vxCellDef="job">
              <div class="flex min-w-0 flex-col">
                <a
                  class="font-medium hover:underline"
                  [routerLink]="[job.jobName]"
                >
                  {{ job.displayName }}
                </a>
                @if (job.description) {
                  <span class="text-muted-foreground line-clamp-2 text-xs">
                    {{ job.description }}
                  </span>
                }
              </div>
            </ng-template>

            <ng-template let-job vxCellDef="schedules">
              @if (job.scheduleCount === 0) {
                <span class="text-muted-foreground">{{
                  t('no-schedules')
                }}</span>
              } @else {
                {{
                  t('active-schedules', {
                    enabled: job.enabledScheduleCount,
                    total: job.scheduleCount,
                  })
                }}
              }
            </ng-template>

            <ng-template let-job vxCellDef="lastExecution">
              @if (job.lastExecution; as execution) {
                <div class="flex flex-col items-start gap-1">
                  <a
                    [attr.aria-label]="
                      t('open-execution', { id: execution.executionId })
                    "
                    [routerLink]="[
                      '/batches',
                      'executions',
                      execution.executionId,
                    ]"
                  >
                    <batch-status-tag
                      [exitStatus]="execution.exitStatus"
                      [status]="execution.status"
                    />
                  </a>
                  <span class="text-muted-foreground text-xs whitespace-nowrap">
                    <vx-date-time
                      class="inline"
                      [date]="execution.startTime ?? execution.createTime"
                    />
                    @let duration = execution.durationMillis | duration;
                    @if (duration) {
                      · {{ duration }}
                    }
                  </span>
                </div>
              } @else {
                <span class="text-muted-foreground">{{
                  t('never-executed')
                }}</span>
              }
            </ng-template>

            <ng-template let-job vxCellDef="nextExecution">
              @if (job.nextExecutionAt) {
                <vx-date-time
                  class="whitespace-nowrap"
                  [date]="job.nextExecutionAt"
                />
              } @else {
                <span class="text-muted-foreground">{{
                  t('not-scheduled')
                }}</span>
              }
            </ng-template>

            <ng-template let-job vxCellDef="actions">
              <button
                variant="none"
                vx-button
                [attr.aria-label]="t('job-actions', { job: job.displayName })"
                [vxMenuTrigger]="jobMenu"
              >
                <vx-icon>more_horiz</vx-icon>
              </button>
              <vx-menu #jobMenu="ngMenu">
                <ng-template ngMenuContent>
                  <button value="start" vxMenuItem (click)="starter.start(job)">
                    <vx-icon>play_arrow</vx-icon>
                    <span>{{ t('start') }}</span>
                  </button>
                  <button
                    value="schedules"
                    vxMenuItem
                    (click)="openSchedules(job)"
                  >
                    <vx-icon>event_repeat</vx-icon>
                    <span>{{ t('manage-schedules') }}</span>
                  </button>
                  <button value="details" vxMenuItem (click)="openJob(job)">
                    <vx-icon>info</vx-icon>
                    <span>{{ t('show-details') }}</span>
                  </button>
                </ng-template>
              </vx-menu>
            </ng-template>
          </vx-data-table>
        </vx-card>
      }
    </ng-container>
  `,
  providers: [BatchJobStarter],
})
export class BatchJobsOverview {
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchJobsApiService);
  protected readonly starter = inject(BatchJobStarter);

  protected readonly I18N = I18N;

  protected readonly jobsQuery = injectQuery(() => ({
    queryKey: BATCHES_KEYS.jobs(),
    queryFn: () => lastValueFrom(this.service.read()),
    refetchInterval: refetchWhileRunning((jobs: { data: BatchJob[] }) =>
      jobs.data.map(job => job.lastExecution?.status)
    ),
  }));

  protected readonly jobs = computed(() => this.jobsQuery.data()?.data ?? []);

  protected readonly error = computed(() => {
    const error = this.jobsQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  protected readonly columns: TableColumn<BatchJob>[] = [
    templateColumn<BatchJob>('job', `${I18N}.job`),
    templateColumn<BatchJob>('schedules', `${I18N}.schedules`),
    templateColumn<BatchJob>('lastExecution', `${I18N}.last-execution`),
    templateColumn<BatchJob>('nextExecution', `${I18N}.next-execution`),
    templateColumn<BatchJob>('actions', `${I18N}.actions`, {
      align: 'end',
      width: '4rem',
    }),
  ];

  protected readonly rowId = (job: BatchJob) => job.jobName;

  protected reload() {
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
  }

  protected openSchedules(job: BatchJob) {
    this.router.navigate(['/batches', 'schedules'], {
      queryParams: { job: job.jobName },
    });
  }

  protected openJob(job: BatchJob) {
    this.router.navigate(['/batches', 'jobs', job.jobName]);
  }
}
