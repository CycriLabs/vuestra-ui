import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BatchJob } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchJobsApiService,
} from '@vuestra/batches/data-access';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellDescription,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { DurationPipe } from '@vuestra/core/l10n';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_JOB_NAME } from '../batches-params';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchScheduleList } from '../schedules/batch-schedule-list';
import { BatchJobStarter } from '../start/batch-job-starter';
import { BatchJobExecutions } from './batch-job-executions';
import { BatchJobParameters } from './batch-job-parameters';

/**
 * A batch job with its parameter definitions, schedules and newest
 * executions.
 */
@Component({
  selector: 'batch-job-detail',
  imports: [
    DurationPipe,
    BatchJobExecutions,
    BatchJobParameters,
    BatchScheduleList,
    BatchStatusTag,
    Button,
    CardImports,
    DateTimeDisplayComponent,
    EmptyState,
    FeatureShellActions,
    FeatureShellDescription,
    FeatureShellTags,
    FeatureShellTitle,
    Icon,
    NotificationBox,
    RouterLink,
    SkeletonDirective,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-job-detail'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="jobQuery.isLoading(); width: '200px'">
          {{ job()?.displayName ?? jobName() }}
        </span>
      </ng-container>

      <ng-container *vxShellActions>
        @if (job(); as job) {
          <button vx-button (click)="starter.start(job)">
            <vx-icon>play_arrow</vx-icon> {{ t('start') }}
          </button>
        }
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="jobQuery.isFetching()"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (job(); as job) {
        @if (job.description) {
          <span *vxShellDescription>{{ job.description }}</span>
        }
        <ng-container *vxShellTags>
          <vx-tag outline>
            <code>{{ job.jobName }}</code>
          </vx-tag>
          @if (job.concurrentExecutionAllowed) {
            <vx-tag outline prependIcon="stacks">
              {{ t('concurrent-allowed') }}
            </vx-tag>
          }
        </ng-container>

        <div class="flex flex-col gap-4">
          <div class="grid gap-4 md:grid-cols-2">
            <vx-card>
              <vx-card-header>
                <vx-card-title>{{ t('last-execution') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                @if (job.lastExecution; as execution) {
                  <div class="flex flex-wrap items-center gap-2 text-sm">
                    <batch-status-tag
                      [exitStatus]="execution.exitStatus"
                      [status]="execution.status"
                    />
                    <vx-date-time
                      class="inline"
                      [date]="execution.startTime ?? execution.createTime"
                    />
                    @let duration = execution.durationMillis | duration;
                    @if (duration) {
                      <span class="text-muted-foreground">
                        {{ duration }}
                      </span>
                    }
                  </div>
                } @else {
                  <span class="text-muted-foreground text-sm">
                    {{ t('never-executed') }}
                  </span>
                }
              </vx-card-content>
            </vx-card>
            <vx-card>
              <vx-card-header>
                <vx-card-title>{{ t('next-execution') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content class="text-sm">
                @if (job.nextExecutionAt) {
                  <vx-date-time [date]="job.nextExecutionAt" />
                } @else {
                  <span class="text-muted-foreground">
                    {{ t('not-scheduled') }}
                  </span>
                }
              </vx-card-content>
            </vx-card>
          </div>

          <vx-card
            class="gap-4"
            role="region"
            [attr.aria-label]="t('parameters')"
          >
            <vx-card-header>
              <vx-card-title>{{ t('parameters') }}</vx-card-title>
            </vx-card-header>
            <batch-job-parameters [parameters]="job.parameters" />
          </vx-card>

          <vx-card
            class="gap-4"
            role="region"
            [attr.aria-label]="t('schedules')"
          >
            <vx-card-header>
              <vx-card-title>{{ t('schedules') }}</vx-card-title>
              <vx-card-subtitle>
                {{
                  t('active-schedules', {
                    enabled: job.enabledScheduleCount,
                    total: job.scheduleCount,
                  })
                }}
              </vx-card-subtitle>
              <a
                size="sm"
                variant="outline"
                vx-button
                [queryParams]="{ job: job.jobName }"
                [routerLink]="['/batches', 'schedules', 'new']"
              >
                <vx-icon>add</vx-icon> {{ t('new-schedule') }}
              </a>
            </vx-card-header>
            <batch-schedule-list [jobName]="job.jobName" />
          </vx-card>

          <vx-card
            class="gap-4"
            role="region"
            [attr.aria-label]="t('recent-executions')"
          >
            <vx-card-header>
              <vx-card-title>{{ t('recent-executions') }}</vx-card-title>
              <a
                size="sm"
                variant="outline"
                vx-button
                [queryParams]="{ job: job.jobName }"
                [routerLink]="['/batches', 'executions']"
              >
                {{ t('all-executions') }}
              </a>
            </vx-card-header>
            <batch-job-executions [jobName]="job.jobName" />
          </vx-card>
        </div>
      } @else if (jobQuery.isError()) {
        @if (notFound()) {
          <vx-empty-state
            icon="search_off"
            [text]="t('not-found-text', { job: jobName() })"
            [title]="t('not-found')"
          />
        } @else {
          <vx-notification-box type="error">
            <div class="flex flex-wrap items-center gap-3">
              <span class="grow">{{
                t('errors.load', { error: error() })
              }}</span>
              <button size="sm" variant="outline" vx-button (click)="reload()">
                {{ t('retry') }}
              </button>
            </div>
          </vx-notification-box>
        }
      }
    </ng-container>
  `,
  providers: [BatchJobStarter],
})
export class BatchJobDetail {
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchJobsApiService);
  protected readonly starter = inject(BatchJobStarter);

  protected readonly jobName = injectParams(PATH_PARAM_JOB_NAME);

  protected readonly jobQuery = injectQuery(() => {
    const jobName = this.jobName() ?? '';
    return {
      queryKey: BATCHES_KEYS.job(jobName),
      queryFn: () => lastValueFrom(this.service.readOne(jobName)),
      enabled: !!jobName,
      // a job that does not exist won't appear by asking again
      retry: (failures: number, error: ApiError) =>
        error.status !== 404 && failures < 3,
      refetchInterval: refetchWhileRunning((job: BatchJob) => [
        job.lastExecution?.status,
      ]),
    };
  });

  protected readonly job = computed(() => this.jobQuery.data());
  protected readonly notFound = computed(
    () => this.jobQuery.error()?.status === 404
  );
  protected readonly error = computed(() => {
    const error = this.jobQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  constructor() {
    injectBreadcrumbLabel(() => this.job()?.displayName);
  }

  protected reload() {
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
  }
}
