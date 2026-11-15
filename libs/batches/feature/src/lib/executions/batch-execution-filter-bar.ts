import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  BatchExecutionSource,
  BatchExecutionSources,
  BatchExecutionStatus,
  BatchExecutionStatuses,
  BatchJob,
} from '@vuestra/batches/api';
import { Button } from '@vuestra/components/button';
import { DateRange, DateRangePicker } from '@vuestra/components/date-picker';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { BatchExecutionFilter } from './batch-executions-params';

/**
 * Filters the execution history by job, status, source and the days the
 * executions were started; a filter by schedule is shown as a removable tag.
 * Every change applies at once.
 */
@Component({
  selector: 'batch-execution-filter-bar',
  imports: [
    Button,
    DateRangePicker,
    FormFieldImports,
    Icon,
    Select,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'batches.sec-executions'"
      class="flex flex-col gap-3"
      role="search"
      [attr.aria-label]="t('filters')"
      (submit)="$event.preventDefault()"
    >
      <div
        class="grid grid-cols-1 items-start gap-3 @lg:grid-cols-2 @4xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
      >
        <vx-form-field>
          <label for="batch-execution-filter-job" vxLabel>{{ t('job') }}</label>
          <vx-select
            bindLabel="displayName"
            bindValue="jobName"
            id="batch-execution-filter-job"
            [ariaLabel]="t('job')"
            [items]="jobs()"
            [loading]="jobsLoading()"
            [placeholder]="t('any-job')"
            [value]="filter().jobName"
            (valueChange)="onJob($event)"
          />
        </vx-form-field>
        <vx-form-field>
          <label for="batch-execution-filter-status" vxLabel>
            {{ t('status') }}
          </label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="batch-execution-filter-status"
            [ariaLabel]="t('status')"
            [items]="statuses()"
            [placeholder]="t('any-status')"
            [searchable]="false"
            [value]="filter().status"
            (valueChange)="onStatus($event)"
          />
        </vx-form-field>
        <vx-form-field>
          <label for="batch-execution-filter-source" vxLabel>
            {{ t('source') }}
          </label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="batch-execution-filter-source"
            [ariaLabel]="t('source')"
            [items]="sources()"
            [placeholder]="t('any-source')"
            [searchable]="false"
            [value]="filter().source"
            (valueChange)="onSource($event)"
          />
        </vx-form-field>
        <vx-form-field>
          <label for="batch-execution-filter-created" vxLabel>
            {{ t('started-between') }}
          </label>
          <vx-date-range-picker
            id="batch-execution-filter-created"
            [endLabel]="t('to')"
            [startLabel]="t('from')"
            [value]="range()"
            (valueChange)="onRangeChange($event)"
          />
        </vx-form-field>
        <button
          class="@lg:mt-7"
          type="button"
          variant="outline"
          vx-button
          [disabled]="!filtered()"
          (click)="resetFilter.emit()"
        >
          <vx-icon>filter_alt_off</vx-icon>
          {{ t('reset-filters') }}
        </button>
      </div>

      @if (filter().scheduleId) {
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <vx-tag
            prependIcon="event_repeat"
            removable
            variant="primary"
            [removeLabel]="t('remove-schedule-filter')"
            (removed)="changeFilter.emit({ scheduleId: null })"
          >
            {{
              t('schedule-filter', {
                schedule: scheduleName() || t('unknown-schedule'),
              })
            }}
          </vx-tag>
        </div>
      }
    </form>
  `,
  // the columns follow the width of the content area, not the viewport
  host: { class: '@container block' },
})
export class BatchExecutionFilterBar {
  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly filter = input.required<BatchExecutionFilter>();
  /** Whether any filter is set. */
  readonly filtered = input(false);
  readonly jobs = input<BatchJob[]>([]);
  readonly jobsLoading = input(false);
  /** Name of the schedule filtered by, if known. */
  readonly scheduleName = input<string | null>(null);

  readonly changeFilter = output<Partial<BatchExecutionFilter>>();
  readonly resetFilter = output<void>();

  protected readonly range = computed<DateRange | null>(() => {
    const { from, to } = this.filter();
    return from || to ? { start: from, end: to } : null;
  });

  protected readonly statuses = computed(() => {
    // translated again when the language changes
    this.lang();
    return BatchExecutionStatuses.map(value => ({
      value,
      label: this.transloco.translate(`batches.statuses.${value}`),
    }));
  });

  protected readonly sources = computed(() => {
    this.lang();
    return BatchExecutionSources.map(value => ({
      value,
      label: this.transloco.translate(`batches.sources.${value}`),
    }));
  });

  protected onJob(jobName: unknown) {
    this.changeFilter.emit({ jobName: (jobName as string | null) ?? null });
  }

  protected onStatus(status: unknown) {
    this.changeFilter.emit({
      status: (status as BatchExecutionStatus | null) ?? null,
    });
  }

  protected onSource(source: unknown) {
    this.changeFilter.emit({
      source: (source as BatchExecutionSource | null) ?? null,
    });
  }

  /** Applies a complete or cleared range, not a half picked one. */
  protected onRangeChange(range: DateRange | null) {
    const from = range?.start ?? null;
    const to = range?.end ?? null;
    if (!!from !== !!to) {
      return;
    }
    const current = this.filter();
    if (
      from?.getTime() === current.from?.getTime() &&
      to?.getTime() === current.to?.getTime()
    ) {
      return;
    }
    this.changeFilter.emit({ from, to });
  }
}
