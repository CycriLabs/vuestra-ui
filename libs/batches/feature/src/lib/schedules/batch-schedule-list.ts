import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BatchSchedule } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { NotificationBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchScheduleActions } from './batch-schedule-actions';
import { BatchScheduleCron } from './batch-schedule-cron';
import { BatchScheduleMenu } from './batch-schedule-menu';

const I18N = 'batches.sec-schedules';

/**
 * Schedules with their timing, state, next and last execution and their
 * actions; those of one job, or of all jobs with a column for the job. Read
 * again while a last execution is running.
 */
@Component({
  selector: 'batch-schedule-list',
  imports: [
    BatchScheduleCron,
    BatchScheduleMenu,
    BatchStatusTag,
    Button,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    NotificationBox,
    RouterLink,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedules'">
      @if (error(); as error) {
        <vx-notification-box class="mx-(--card-padding)" type="error">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grow">{{ t('errors.load', { error }) }}</span>
            <button size="sm" variant="outline" vx-button (click)="reload()">
              {{ t('retry') }}
            </button>
          </div>
        </vx-notification-box>
      } @else {
        <vx-data-table
          [columns]="columns()"
          [data]="schedules()"
          [emptyLabel]="emptyLabel()"
          [loading]="schedulesQuery.isLoading()"
          [loadingLabel]="I18N + '.loading'"
          [paginate]="false"
          [rowId]="rowId"
        >
          <ng-template let-schedule vxCellDef="name">
            <a
              class="font-medium hover:underline"
              [routerLink]="['/batches', 'schedules', schedule.id]"
            >
              {{ schedule.name }}
            </a>
          </ng-template>
          <ng-template let-schedule vxCellDef="job">
            <a
              class="hover:underline"
              [routerLink]="['/batches', 'jobs', schedule.jobName]"
            >
              {{ schedule.jobDisplayName }}
            </a>
          </ng-template>
          <ng-template let-schedule vxCellDef="timing">
            <batch-schedule-cron
              class="text-sm"
              [cronExpression]="schedule.cronExpression"
              [timeZone]="schedule.timeZone"
            />
          </ng-template>
          <ng-template let-schedule vxCellDef="enabled">
            <vx-tag [variant]="schedule.enabled ? 'success' : 'default'">
              {{ t(schedule.enabled ? 'enabled' : 'disabled') }}
            </vx-tag>
          </ng-template>
          <ng-template let-schedule vxCellDef="nextExecution">
            @if (schedule.nextExecutionAt) {
              <vx-date-time
                class="whitespace-nowrap"
                [date]="schedule.nextExecutionAt"
              />
            } @else {
              <span class="text-muted-foreground">–</span>
            }
          </ng-template>
          <ng-template let-schedule vxCellDef="lastExecution">
            @if (schedule.lastExecution; as execution) {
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
                <vx-date-time
                  class="text-muted-foreground text-xs whitespace-nowrap"
                  [date]="execution.startTime ?? execution.createTime"
                />
              </div>
            } @else {
              <span class="text-muted-foreground">{{
                t('never-executed')
              }}</span>
            }
          </ng-template>
          <ng-template let-schedule vxCellDef="actions">
            <batch-schedule-menu [schedule]="schedule" />
          </ng-template>
        </vx-data-table>
      }
    </ng-container>
  `,
  providers: [BatchScheduleActions],
  host: { class: 'block' },
})
export class BatchScheduleList {
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BatchSchedulesApiService);

  /** The job whose schedules are listed; `null` for all jobs. */
  readonly jobName = input<string | null>(null);
  /** Only enabled or disabled schedules; `null` for both. */
  readonly enabled = input<boolean | null>(null);

  protected readonly I18N = I18N;

  protected readonly schedulesQuery = injectQuery(() => {
    const params = {
      jobName: this.jobName() ?? undefined,
      enabled: this.enabled() ?? undefined,
    };
    return {
      queryKey: BATCHES_KEYS.scheduleList(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      refetchInterval: refetchWhileRunning(
        (schedules: { data: BatchSchedule[] }) =>
          schedules.data.map(schedule => schedule.lastExecution?.status)
      ),
    };
  });

  protected readonly schedules = computed(
    () => this.schedulesQuery.data()?.data ?? []
  );

  protected readonly error = computed(() => {
    const error = this.schedulesQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  protected readonly emptyLabel = computed(() => {
    if (this.jobName()) {
      return `${I18N}.no-job-schedules`;
    }
    return this.enabled() === null
      ? `${I18N}.no-schedules`
      : `${I18N}.no-matching-schedules`;
  });

  protected readonly columns = computed<TableColumn<BatchSchedule>[]>(() => [
    templateColumn<BatchSchedule>('name', `${I18N}.name`),
    ...(this.jobName()
      ? []
      : [templateColumn<BatchSchedule>('job', `${I18N}.job`)]),
    templateColumn<BatchSchedule>('timing', `${I18N}.timing`),
    templateColumn<BatchSchedule>('enabled', `${I18N}.state`),
    templateColumn<BatchSchedule>('nextExecution', `${I18N}.next-execution`),
    templateColumn<BatchSchedule>('lastExecution', `${I18N}.last-execution`),
    templateColumn<BatchSchedule>('actions', `${I18N}.actions`, {
      align: 'end',
      width: '4rem',
    }),
  ]);

  protected readonly rowId = (schedule: BatchSchedule) => schedule.id;

  protected reload() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.schedules(),
    });
  }
}
