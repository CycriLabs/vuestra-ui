import { Component, computed, inject, input } from '@angular/core';
import { BatchSchedule } from '@vuestra/batches/api';
import {
  BATCHES_KEYS,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';

const I18N = 'batches.sec-job-detail';

/** The schedules of a job with their cron expression and next execution. */
@Component({
  selector: 'batch-job-schedules',
  imports: [
    ApiErrorBox,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'batches'">
      @if (schedulesQuery.isError()) {
        <vx-api-error-box
          class="px-(--card-padding)"
          [query]="schedulesQuery"
        />
      } @else {
        <vx-data-table
          [columns]="columns"
          [data]="schedules()"
          [emptyLabel]="I18N + '.no-schedules'"
          [loading]="schedulesQuery.isLoading()"
          [paginate]="false"
          [rowId]="rowId"
        >
          <ng-template let-schedule vxCellDef="cron">
            <div class="flex flex-col">
              <code class="text-xs">{{ schedule.cronExpression }}</code>
              <span class="text-muted-foreground text-xs">
                {{ schedule.timeZone }}
              </span>
            </div>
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
        </vx-data-table>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class BatchJobSchedules {
  private readonly service = inject(BatchSchedulesApiService);

  readonly jobName = input.required<string>();

  protected readonly I18N = I18N;

  protected readonly schedulesQuery = injectQuery(() => {
    const params = { jobName: this.jobName() };
    return {
      queryKey: BATCHES_KEYS.scheduleList(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
    };
  });

  protected readonly schedules = computed(
    () => this.schedulesQuery.data()?.data ?? []
  );

  protected readonly columns: TableColumn<BatchSchedule>[] = [
    textColumn<BatchSchedule, 'name'>('name', 'batches.name'),
    templateColumn<BatchSchedule>('cron', 'batches.cron-expression'),
    templateColumn<BatchSchedule>('enabled', 'batches.enabled'),
    templateColumn<BatchSchedule>('nextExecution', 'batches.next-execution'),
  ];

  protected readonly rowId = (schedule: BatchSchedule) => schedule.id;
}
