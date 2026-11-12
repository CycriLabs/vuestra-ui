import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BatchSchedule } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchJobsApiService,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_SCHEDULE_ID } from '../batches-params';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchScheduleActions } from './batch-schedule-actions';
import { BatchScheduleForm } from './batch-schedule-form';

const I18N = 'batches.sec-schedule-detail';

/**
 * A schedule with its last and next execution and the form to change it;
 * it can be executed now, enabled or disabled and deleted, and links to its
 * executions and its job.
 */
@Component({
  selector: 'batch-schedule-detail',
  imports: [
    BatchScheduleForm,
    BatchStatusTag,
    Button,
    CardImports,
    DateTimeDisplayComponent,
    EmptyState,
    FeatureShellActions,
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
    <ng-container *transloco="let t; prefix: 'batches.sec-schedule-detail'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="scheduleQuery.isLoading(); width: '200px'">
          {{ schedule()?.name ?? t('title') }}
        </span>
      </ng-container>

      @if (schedule(); as schedule) {
        <ng-container *vxShellActions>
          <button vx-button (click)="actions.execute(schedule)">
            <vx-icon>play_arrow</vx-icon> {{ t('execute-now') }}
          </button>
          <a
            variant="outline"
            vx-button
            [queryParams]="{ schedule: schedule.id }"
            [routerLink]="['/batches', 'executions']"
          >
            <vx-icon>history</vx-icon> {{ t('executions') }}
          </a>
          <button
            variant="outline"
            vx-button
            [disabled]="actions.toggleMutation.isPending()"
            (click)="actions.toggle(schedule)"
          >
            <vx-icon>{{
              schedule.enabled ? 'pause_circle' : 'play_circle'
            }}</vx-icon>
            {{ t(schedule.enabled ? 'disable' : 'enable') }}
          </button>
          <button
            variant="outline"
            vx-button
            [attr.aria-label]="t('delete')"
            (click)="delete(schedule)"
          >
            <vx-icon>delete</vx-icon>
          </button>
        </ng-container>

        <ng-container *vxShellTags>
          <a [routerLink]="['/batches', 'jobs', schedule.jobName]">
            <vx-tag outline prependIcon="work_history">
              {{ schedule.jobDisplayName }}
            </vx-tag>
          </a>
          <vx-tag [variant]="schedule.enabled ? 'success' : 'default'">
            {{ t(schedule.enabled ? 'enabled' : 'disabled') }}
          </vx-tag>
        </ng-container>

        <div class="flex flex-col gap-4">
          <div class="grid gap-4 md:grid-cols-2">
            <vx-card>
              <vx-card-header>
                <vx-card-title>{{ t('last-execution') }}</vx-card-title>
              </vx-card-header>
              <vx-card-content>
                @if (schedule.lastExecution; as execution) {
                  <a
                    class="flex flex-wrap items-center gap-2 text-sm hover:underline"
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
                    <span class="tabular-nums"
                      >#{{ execution.executionId }}</span
                    >
                    <vx-date-time
                      class="inline"
                      [date]="execution.startTime ?? execution.createTime"
                    />
                  </a>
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
                @if (schedule.nextExecutionAt) {
                  <vx-date-time [date]="schedule.nextExecutionAt" />
                } @else {
                  <span class="text-muted-foreground">
                    {{ t(schedule.enabled ? 'never' : 'not-enabled') }}
                  </span>
                }
              </vx-card-content>
            </vx-card>
          </div>

          <vx-card role="region" [attr.aria-label]="t('settings')">
            <vx-card-header>
              <vx-card-title>{{ t('settings') }}</vx-card-title>
            </vx-card-header>
            <vx-card-content>
              @if (job(); as job) {
                <!-- created again for another schedule -->
                @for (current of [schedule]; track current.id) {
                  <batch-schedule-form
                    [job]="job"
                    [schedule]="current"
                    (cancelled)="backToList(schedule)"
                    (saved)="saved($event)"
                  />
                }
              } @else if (jobQuery.isError()) {
                <vx-notification-box type="warning">
                  {{
                    t(jobNotFound() ? 'job-not-found' : 'errors.load-job', {
                      job: schedule.jobDisplayName,
                      error: jobError(),
                    })
                  }}
                </vx-notification-box>
              } @else {
                <span class="text-muted-foreground text-sm">
                  {{ t('loading-job') }}
                </span>
              }
            </vx-card-content>
          </vx-card>
        </div>
      } @else if (scheduleQuery.isError()) {
        @if (notFound()) {
          <vx-empty-state
            icon="search_off"
            [text]="t('not-found-text')"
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
  providers: [BatchScheduleActions],
})
export class BatchScheduleDetail {
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchSchedulesApiService);
  private readonly jobsService = inject(BatchJobsApiService);
  protected readonly actions = inject(BatchScheduleActions);

  protected readonly scheduleId = injectParams(PATH_PARAM_SCHEDULE_ID);

  protected readonly scheduleQuery = injectQuery(() => {
    const id = this.scheduleId() ?? '';
    return {
      queryKey: BATCHES_KEYS.schedule(id),
      queryFn: () => lastValueFrom(this.service.readOne(id)),
      enabled: !!id,
      // a schedule that does not exist won't appear by asking again
      retry: (failures: number, error: ApiError) =>
        error.status !== 404 && failures < 3,
      refetchInterval: refetchWhileRunning((schedule: BatchSchedule) => [
        schedule.lastExecution?.status,
      ]),
    };
  });
  protected readonly schedule = computed(() => this.scheduleQuery.data());

  /** The job, for the parameters the schedule can set. */
  protected readonly jobQuery = injectQuery(() => {
    const jobName = this.schedule()?.jobName ?? '';
    return {
      queryKey: BATCHES_KEYS.job(jobName),
      queryFn: () => lastValueFrom(this.jobsService.readOne(jobName)),
      enabled: !!jobName,
      retry: (failures: number, error: ApiError) =>
        error.status !== 404 && failures < 3,
    };
  });
  protected readonly job = computed(() => this.jobQuery.data());

  protected readonly notFound = computed(
    () => this.scheduleQuery.error()?.status === 404
  );
  protected readonly jobNotFound = computed(
    () => this.jobQuery.error()?.status === 404
  );
  protected readonly error = computed(() =>
    this.errorMessage(this.scheduleQuery.error())
  );
  protected readonly jobError = computed(() =>
    this.errorMessage(this.jobQuery.error())
  );

  constructor() {
    injectBreadcrumbLabel(() => this.schedule()?.name);
  }

  protected reload() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
  }

  protected saved(schedule: BatchSchedule) {
    this.toastService.success({
      message: `${I18N}.saved`,
      params: { schedule: schedule.name },
    });
    this.queryClient.setQueryData(BATCHES_KEYS.schedule(schedule.id), schedule);
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
    this.queryClient.invalidateQueries({ queryKey: BATCHES_KEYS.jobs() });
  }

  protected delete(schedule: BatchSchedule) {
    this.actions.delete(schedule, () => this.backToList(schedule));
  }

  protected backToList(schedule: BatchSchedule) {
    this.router.navigate(['/batches', 'schedules'], {
      queryParams: { job: schedule.jobName },
    });
  }

  private errorMessage(error: ApiError | null): string | null {
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  }
}
