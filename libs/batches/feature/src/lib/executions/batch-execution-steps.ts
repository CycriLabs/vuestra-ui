import { Component, input } from '@angular/core';
import { BatchStepExecution } from '@vuestra/batches/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import {
  CellDef,
  DataTable,
  RowDetailDef,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DurationPipe } from '@vuestra/core/l10n';
import { BatchStatusTag } from '../shared';
import { BatchExecutionFailure } from './batch-execution-failure';

const I18N = 'batches.sec-execution-detail';

/** Skipped items of a step, while reading, processing or writing. */
function skipCount(step: BatchStepExecution): number {
  return step.readSkipCount + step.processSkipCount + step.writeSkipCount;
}

function countColumn(
  id: string,
  header: string,
  value?: (step: BatchStepExecution) => number
): TableColumn<BatchStepExecution> {
  return { id, header, align: 'end', value };
}

/** The steps of an execution with their counts; a failure in the details. */
@Component({
  selector: 'batch-execution-steps',
  imports: [
    DurationPipe,
    BatchExecutionFailure,
    BatchStatusTag,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    RowDetailDef,
    TranslocoDirective,
  ],
  template: `
    <vx-data-table
      *transloco="let t; prefix: 'batches.sec-execution-detail'"
      [columns]="columns"
      [data]="steps()"
      [emptyLabel]="I18N + '.no-steps'"
      [paginate]="false"
      [rowId]="rowId"
    >
      <ng-template let-step vxCellDef="status">
        <batch-status-tag
          [exitStatus]="step.exitStatus"
          [status]="step.status"
        />
      </ng-template>
      <ng-template let-step vxCellDef="startTime">
        <vx-date-time class="whitespace-nowrap" [date]="step.startTime" />
      </ng-template>
      <ng-template let-step vxCellDef="duration">
        <span class="whitespace-nowrap tabular-nums">
          {{ step.durationMillis | duration }}
        </span>
      </ng-template>
      <ng-template let-step vxRowDetailDef>
        @if (step.failure) {
          <batch-execution-failure class="p-3" [failure]="step.failure" />
        } @else {
          <p class="text-muted-foreground p-3 text-sm">{{ t('no-failure') }}</p>
        }
      </ng-template>
    </vx-data-table>
  `,
  host: { class: 'block' },
})
export class BatchExecutionSteps {
  readonly steps = input.required<BatchStepExecution[]>();

  protected readonly I18N = I18N;

  protected readonly columns: TableColumn<BatchStepExecution>[] = [
    { id: 'stepName', header: `${I18N}.step` },
    templateColumn<BatchStepExecution>('status', 'batches.status'),
    templateColumn<BatchStepExecution>('startTime', 'batches.start'),
    templateColumn<BatchStepExecution>('duration', 'batches.duration', {
      align: 'end',
    }),
    countColumn('readCount', `${I18N}.read`),
    countColumn('writeCount', `${I18N}.written`),
    countColumn('filterCount', `${I18N}.filtered`),
    countColumn('skipCount', `${I18N}.skipped`, skipCount),
    countColumn('commitCount', `${I18N}.commits`),
    countColumn('rollbackCount', `${I18N}.rollbacks`),
  ];

  protected readonly rowId = (step: BatchStepExecution) => step.stepExecutionId;
}
