import { Component, input } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { browserTimeZone } from '../shared';

/**
 * The next times a schedule executes, in the user's time zone, as the
 * backend computes them from the cron expression and the schedule's zone.
 */
@Component({
  selector: 'batch-schedule-preview',
  imports: [DateTimeDisplayComponent, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedule-form'">
      <span class="text-sm font-medium" [id]="id() + '-label'">
        {{ t('next-executions') }}
      </span>
      @if (error(); as error) {
        <span class="text-muted-foreground text-sm">{{ error }}</span>
      } @else if (loading()) {
        <span class="text-muted-foreground text-sm">{{
          t('calculating')
        }}</span>
      } @else if (dates().length === 0) {
        <span class="text-muted-foreground text-sm">{{ t('never') }}</span>
      } @else {
        <ol
          class="flex flex-col gap-1 text-sm tabular-nums"
          [attr.aria-labelledby]="id() + '-label'"
        >
          @for (date of dates(); track date) {
            <li><vx-date-time [date]="date" /></li>
          }
        </ol>
        <span class="text-muted-foreground text-xs">
          {{ t('local-times', { zone: localZone }) }}
        </span>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-1.5', 'aria-live': 'polite' },
})
export class BatchSchedulePreview {
  readonly id = input('batch-schedule-preview');
  readonly dates = input<string[]>([]);
  readonly loading = input(false);
  /** Why there is no preview, e.g. an invalid cron expression. */
  readonly error = input<string | null>(null);

  protected readonly localZone = browserTimeZone();
}
