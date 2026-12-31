import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BatchExecution,
  BatchExecutionQueryParams,
} from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchExecutionsApiService,
} from '@vuestra/batches/data-access';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DurationPipe } from '@vuestra/core/l10n';
import { lastValueFrom } from 'rxjs';
import { BatchStatusTag, refetchWhileRunning } from '../shared';

const I18N = 'batches.sec-job-detail';

/** Number of executions shown on the job detail. */
export const RECENT_EXECUTIONS = 10;

/** The newest executions of a job, read again while one is running. */
@Component({
  selector: 'batch-job-executions',
  imports: [
    ApiErrorBox,
    DurationPipe,
    BatchStatusTag,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    RouterLink,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches'">
      @if (executionsQuery.isError()) {
        <vx-api-error-box
          class="px-(--card-padding)"
          [query]="executionsQuery"
        />
      } @else {
        <vx-data-table
          [columns]="columns"
          [data]="executions()"
          [emptyLabel]="I18N + '.no-executions'"
          [loading]="executionsQuery.isLoading()"
          [paginate]="false"
          [rowId]="rowId"
        >
          <ng-template let-execution vxCellDef="executionId">
            <a
              class="font-medium tabular-nums hover:underline"
              [routerLink]="['/batches', 'executions', execution.executionId]"
            >
              #{{ execution.executionId }}
            </a>
          </ng-template>
          <ng-template let-execution vxCellDef="source">
            @if (execution.source) {
              {{ t('sources.' + execution.source) }}
            }
          </ng-template>
          <ng-template let-execution vxCellDef="startTime">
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
        </vx-data-table>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class BatchJobExecutions {
  private readonly service = inject(BatchExecutionsApiService);

  readonly jobName = input.required<string>();

  protected readonly I18N = I18N;

  private readonly params = computed<BatchExecutionQueryParams>(() => ({
    jobName: this.jobName(),
    $top: RECENT_EXECUTIONS,
    $skip: 0,
    $sort: ['createTime,desc'],
  }));

  protected readonly executionsQuery = injectQuery(() => {
    const params = this.params();
    return {
      queryKey: BATCHES_KEYS.executionList(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      refetchInterval: refetchWhileRunning((list: { data: BatchExecution[] }) =>
        list.data.map(execution => execution.status)
      ),
    };
  });

  protected readonly executions = computed(
    () => this.executionsQuery.data()?.data ?? []
  );

  protected readonly columns: TableColumn<BatchExecution>[] = [
    templateColumn<BatchExecution>('executionId', 'batches.execution-id'),
    templateColumn<BatchExecution>('source', 'batches.source'),
    templateColumn<BatchExecution>('startTime', 'batches.start'),
    templateColumn<BatchExecution>('duration', 'batches.duration'),
    templateColumn<BatchExecution>('status', 'batches.status'),
  ];

  protected readonly rowId = (execution: BatchExecution) =>
    execution.executionId;
}
