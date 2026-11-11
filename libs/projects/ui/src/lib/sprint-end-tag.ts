import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { TranslocoPipe } from '@vuestra/core/i18n';

/**
 * How long a sprint still runs, from the days left including today (1 on
 * its last day, 0 or less once it's over): "{n} days left", "Last day",
 * "Ended yesterday" or "Ended {n} days ago" in the error color.
 */
@Component({
  selector: 'sprint-end-tag',
  imports: [Tag, TranslocoPipe],
  template: `
    @let days = remainingDays();
    @if (days !== null) {
      <vx-tag [outline]="days > 0" [variant]="days > 0 ? 'default' : 'error'">
        {{ key() | transloco: { days: days, ago: 1 - days } }}
      </vx-tag>
    }
  `,
  host: { class: 'inline-flex' },
})
export class SprintEndTag {
  /** Days left including today; `null` without an end date. */
  readonly remainingDays = input.required<number | null>();

  protected readonly key = computed(() => {
    const days = this.remainingDays() ?? 0;
    if (days > 1) {
      return 'projects.labels.sprintEnd.daysLeft';
    }
    if (days === 1) {
      return 'projects.labels.sprintEnd.lastDay';
    }
    return days === 0
      ? 'projects.labels.sprintEnd.endedYesterday'
      : 'projects.labels.sprintEnd.endedDaysAgo';
  });
}
