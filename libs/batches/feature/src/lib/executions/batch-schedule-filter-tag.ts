import { Component, computed, inject, input, output } from '@angular/core';
import {
  BATCHES_KEYS,
  BatchSchedulesApiService,
} from '@vuestra/batches/data-access';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';

/**
 * The filter of the execution history by a schedule, e.g. set by a link of
 * the schedule, as removable tag with the name of the schedule.
 */
@Component({
  selector: 'batch-schedule-filter-tag',
  imports: [Tag, TranslocoDirective],
  template: `
    <vx-tag
      *transloco="let t; prefix: 'batches.sec-executions'"
      prependIcon="event_repeat"
      removable
      variant="primary"
      [removeLabel]="t('remove-schedule-filter')"
      (removed)="removed.emit()"
    >
      {{ t('schedule-filter', { schedule: name() || t('unknown-schedule') }) }}
    </vx-tag>
  `,
})
export class BatchScheduleFilterTag {
  private readonly schedulesService = inject(BatchSchedulesApiService);

  readonly scheduleId = input.required<string>();
  /** Name to show while the schedule is loaded or after it was deleted. */
  readonly fallbackName = input<string | null>(null);

  readonly removed = output<void>();

  private readonly scheduleQuery = injectQuery(() => {
    const scheduleId = this.scheduleId();
    return {
      queryKey: BATCHES_KEYS.schedule(scheduleId),
      queryFn: () => lastValueFrom(this.schedulesService.readOne(scheduleId)),
      retry: false,
    };
  });

  protected readonly name = computed(
    () => this.scheduleQuery.data()?.name ?? this.fallbackName()
  );
}
