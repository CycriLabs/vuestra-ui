import { booleanAttribute, Component, computed, input } from '@angular/core';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { DateFormatOptions } from '@vuestra/core/l10n';
import { isBefore, parseISO, startOfDay } from 'date-fns';

const DATE_OPTIONS: DateFormatOptions = { dateStyle: 'medium' };

/** Whether a due date lies before `today` and the work isn't done. */
export function isOverdue(
  dueDate: string | null | undefined,
  done: boolean,
  today: Date = new Date()
): boolean {
  return (
    !!dueDate &&
    !done &&
    isBefore(startOfDay(parseISO(dueDate)), startOfDay(today))
  );
}

/**
 * A due date, `—` without one. Past due dates of work that isn't done read
 * "{date} · overdue" in the destructive color.
 */
@Component({
  selector: 'due-date',
  imports: [DateTimeDisplayComponent, TranslocoPipe],
  template: `
    @if (parsed(); as parsed) {
      <vx-date-time class="inline" [date]="parsed" [options]="options" />
      @if (overdue()) {
        · {{ 'projects.labels.overdue' | transloco }}
      }
    } @else {
      <span class="text-muted-foreground">—</span>
    }
  `,
  host: {
    class: 'whitespace-nowrap',
    '[class.text-destructive]': 'overdue()',
  },
})
export class DueDate {
  readonly date = input<string | null | undefined>();
  /** Whether the work is done; done work is never overdue. */
  readonly done = input(false, { transform: booleanAttribute });
  /** Reference day; defaults to the day the component was created. */
  readonly today = input<Date>(new Date());

  protected readonly options = DATE_OPTIONS;
  protected readonly parsed = computed(() => {
    const date = this.date();
    return date ? parseISO(date) : null;
  });
  protected readonly overdue = computed(() =>
    isOverdue(this.date(), this.done(), this.today())
  );
}
