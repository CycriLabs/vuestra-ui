import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BatchExecution } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchExecutionsApiService,
  BatchJobsApiService,
} from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { injectQuery, keepPreviousData, QueryClient } from '@vuestra/core/http';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import { DurationPipe } from '@vuestra/core/l10n';
import { lastValueFrom } from 'rxjs';
import {
  batchErrorMessage,
  BatchStatusTag,
  refetchWhileRunning,
} from '../shared';
import { BatchExecutionActions } from './batch-execution-actions';
import { BatchExecutionMenu } from './batch-execution-menu';
import { BatchScheduleFilterTag } from './batch-schedule-filter-tag';
import {
  batchExecutionsParams,
  toExecutionQueryParams,
} from './batch-executions-params';

const I18N = 'batches.sec-executions';

/**
 * The executions of all jobs, newest first, paged and sorted by the backend
 * and filtered by job, status, source, schedule and the days they started.
 * Read again while an execution of the page is running.
 */
@Component({
  selector: 'batch-executions-history',
  imports: [
    DurationPipe,
    BatchExecutionMenu,
    BatchScheduleFilterTag,
    BatchStatusTag,
    Button,
    CardImports,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    FilterBar,
    FeatureShellActions,
    Icon,
    NotificationBox,
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-executions'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="executionsQuery.isFetching()"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <vx-card class="gap-4" role="region" [attr.aria-label]="t('executions')">
        <vx-card-content>
          <vx-filter-bar [label]="t('filters')" [state]="params.filters">
            @if (params.filters.value().schedule; as scheduleId) {
              <batch-schedule-filter-tag
                [fallbackName]="scheduleName()"
                [scheduleId]="scheduleId"
                (removed)="params.filters.set({ schedule: null })"
              />
            }
          </vx-filter-bar>
        </vx-card-content>

        @if (error(); as error) {
          <vx-card-content>
            <vx-notification-box type="error">
              <div class="flex flex-wrap items-center gap-3">
                <span class="grow">{{ t('errors.load', { error }) }}</span>
                <button
                  size="sm"
                  variant="outline"
                  vx-button
                  (click)="reload()"
                >
                  {{ t('retry') }}
                </button>
              </div>
            </vx-notification-box>
          </vx-card-content>
        } @else {
          <vx-data-table
            [columns]="columns"
            [data]="executions()"
            [emptyLabel]="
              params.filters.active()
                ? I18N + '.no-matches'
                : I18N + '.no-executions'
            "
            [loading]="executionsQuery.isFetching()"
            [loadingLabel]="I18N + '.loading'"
            [pageIndex]="params.state().pageIndex"
            [pageSize]="params.state().pageSize"
            [rowId]="rowId"
            [sort]="params.state().sort"
            [totalItems]="totalItems()"
            (stateChange)="params.setState($event)"
          >
            <ng-template let-execution vxCellDef="executionId">
              <a
                class="font-medium tabular-nums hover:underline"
                [routerLink]="['/batches', 'executions', execution.executionId]"
              >
                #{{ execution.executionId }}
              </a>
            </ng-template>

            <ng-template let-execution vxCellDef="jobName">
              <a
                class="hover:underline"
                [routerLink]="['/batches', 'jobs', execution.jobName]"
              >
                {{ execution.jobDisplayName }}
              </a>
            </ng-template>

            <ng-template let-execution vxCellDef="source">
              @if (execution.source) {
                <div class="flex flex-col items-start gap-0.5">
                  <span class="flex items-center gap-1">
                    <vx-icon size="xs">
                      {{
                        execution.source === 'SCHEDULED'
                          ? 'event_repeat'
                          : 'person'
                      }}
                    </vx-icon>
                    {{ 'batches.sources.' + execution.source | transloco }}
                  </span>
                  <span class="text-muted-foreground text-xs">
                    {{ execution.scheduleName ?? execution.startedBy }}
                  </span>
                </div>
              }
            </ng-template>

            <ng-template let-execution vxCellDef="createTime">
              <vx-date-time
                class="whitespace-nowrap"
                [date]="execution.startTime ?? execution.createTime"
              />
            </ng-template>

            <ng-template let-execution vxCellDef="duration">
              <span class="whitespace-nowrap tabular-nums">
                {{ execution.durationMillis | duration }}
              </span>
            </ng-template>

            <ng-template let-execution vxCellDef="status">
              <batch-status-tag
                [exitStatus]="execution.exitStatus"
                [status]="execution.status"
              />
            </ng-template>

            <ng-template let-execution vxCellDef="actions">
              <batch-execution-menu [execution]="execution" />
            </ng-template>
          </vx-data-table>
        }
      </vx-card>
    </ng-container>
  `,
  // the actions of the rows
  providers: [BatchExecutionActions],
})
export class BatchExecutionsHistory {
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly executionsService = inject(BatchExecutionsApiService);
  private readonly jobsService = inject(BatchJobsApiService);

  protected readonly I18N = I18N;
  protected readonly params = batchExecutionsParams(() =>
    this.jobs().map(job => ({ value: job.jobName, label: job.displayName }))
  );

  private readonly queryParams = computed(() =>
    toExecutionQueryParams(this.params.filters.value(), this.params.state())
  );

  protected readonly executionsQuery = injectQuery(() => {
    const params = this.queryParams();
    return {
      queryKey: BATCHES_KEYS.executionList(params),
      queryFn: () => lastValueFrom(this.executionsService.read(params)),
      placeholderData: keepPreviousData,
      refetchInterval: refetchWhileRunning((list: { data: BatchExecution[] }) =>
        list.data.map(execution => execution.status)
      ),
    };
  });

  /** The jobs to filter by. */
  protected readonly jobsQuery = injectQuery(() => ({
    queryKey: BATCHES_KEYS.jobs(),
    queryFn: () => lastValueFrom(this.jobsService.read()),
  }));

  protected readonly executions = computed(
    () => this.executionsQuery.data()?.data ?? []
  );
  protected readonly totalItems = computed(
    () => this.executionsQuery.data()?.meta.totalCount ?? 0
  );
  protected readonly jobs = computed(() => this.jobsQuery.data()?.data ?? []);
  /** Name of a schedule of the page, while the filtered one is loaded. */
  protected readonly scheduleName = computed(
    () =>
      this.executions().find(execution => execution.scheduleName)
        ?.scheduleName ?? null
  );

  protected readonly error = computed(() => {
    const error = this.executionsQuery.error();
    return error
      ? batchErrorMessage(error, {
          unreachable: this.transloco.translate('batches.errors.unreachable'),
        })
      : null;
  });

  protected readonly columns: TableColumn<BatchExecution>[] = [
    templateColumn<BatchExecution>('executionId', 'batches.execution-id', {
      sortable: true,
    }),
    templateColumn<BatchExecution>('jobName', 'batches.job-name', {
      sortable: true,
    }),
    templateColumn<BatchExecution>('source', 'batches.source'),
    templateColumn<BatchExecution>('createTime', 'batches.start', {
      sortable: true,
    }),
    templateColumn<BatchExecution>('duration', 'batches.duration', {
      align: 'end',
    }),
    templateColumn<BatchExecution>('status', 'batches.status', {
      sortable: true,
    }),
    templateColumn<BatchExecution>('actions', `${I18N}.actions`, {
      align: 'end',
      width: '4rem',
    }),
  ];

  protected readonly rowId = (execution: BatchExecution) =>
    execution.executionId;

  protected reload() {
    this.queryClient.invalidateQueries({
      queryKey: BATCHES_KEYS.executions(),
    });
  }
}
