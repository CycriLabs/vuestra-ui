import { Component, input } from '@angular/core';
import {
  BatchExecutionStatistics,
  BatchFailedItem,
} from '@vuestra/batches/api';
import { Stat, Stats } from '@vuestra/components/stat';
import { DataTable, TableColumn, textColumn } from '@vuestra/components/table';
import { TranslocoDirective } from '@vuestra/core/i18n';

const I18N = 'batches.sec-execution-detail';

/**
 * The business statistics of an execution and the business objects it
 * could not process.
 */
@Component({
  selector: 'batch-execution-statistics',
  imports: [DataTable, Stat, Stats, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-execution-detail'">
      @let stats = statistics();
      <vx-stats>
        <vx-stat [title]="t('fetched')" [value]="stats.fetched" />
        <vx-stat [title]="t('processed')" [value]="stats.processed" />
        <vx-stat [title]="t('failed')" [value]="stats.failed" />
        <vx-stat [title]="t('skipped-items')" [value]="stats.skipped" />
      </vx-stats>

      @if (stats.failedItems.length > 0) {
        <section
          class="flex flex-col gap-2"
          [attr.aria-label]="t('failed-items')"
        >
          <h3 class="text-sm font-semibold">{{ t('failed-items') }}</h3>
          <vx-data-table
            [columns]="columns"
            [data]="stats.failedItems"
            [pageSize]="10"
            [pageSizeOptions]="[10, 25, 100]"
          />
          @if (stats.failedItemsTruncated) {
            <p class="text-muted-foreground text-xs">
              {{
                t('failed-items-truncated', { count: stats.failedItems.length })
              }}
            </p>
          }
        </section>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class BatchExecutionStatisticsView {
  readonly statistics = input.required<BatchExecutionStatistics>();

  protected readonly columns: TableColumn<BatchFailedItem>[] = [
    textColumn<BatchFailedItem, 'reference'>('reference', `${I18N}.reference`),
    textColumn<BatchFailedItem, 'message'>('message', `${I18N}.message`),
  ];
}
