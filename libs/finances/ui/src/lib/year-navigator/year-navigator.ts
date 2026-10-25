import { Component, computed, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';

/**
 * Switches between years: previous and next year, and back to the current
 * year. The buttons are disabled outside of `min` and `max`.
 */
@Component({
  selector: 'year-navigator',
  imports: [Button, Icon, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.year-navigator'">
      <button
        data-test="previous"
        variant="outline"
        vx-button
        [attr.aria-label]="t('previous')"
        [disabled]="!hasPrevious()"
        (click)="select(year() - 1)"
      >
        <vx-icon>chevron_left</vx-icon>
      </button>
      <span
        aria-live="polite"
        class="min-w-16 text-center text-lg font-semibold tabular-nums"
        data-test="year"
      >
        {{ year() }}
      </span>
      <button
        data-test="next"
        variant="outline"
        vx-button
        [attr.aria-label]="t('next')"
        [disabled]="!hasNext()"
        (click)="select(year() + 1)"
      >
        <vx-icon>chevron_right</vx-icon>
      </button>
      <button
        data-test="current"
        variant="outline"
        vx-button
        [disabled]="!canSelectCurrentYear()"
        (click)="select(currentYear)"
      >
        {{ t('current-year') }}
      </button>
    </ng-container>
  `,
  host: {
    class: 'flex items-center gap-2',
  },
})
export class YearNavigator {
  readonly year = input.required<number>();
  /** First selectable year; unlimited if not set. */
  readonly min = input<number | null>(null);
  /** Last selectable year; unlimited if not set. */
  readonly max = input<number | null>(null);

  readonly yearChange = output<number>();

  protected readonly currentYear = new Date().getFullYear();

  protected readonly hasPrevious = computed(() =>
    this.isSelectable(this.year() - 1)
  );
  protected readonly hasNext = computed(() =>
    this.isSelectable(this.year() + 1)
  );
  protected readonly canSelectCurrentYear = computed(
    () =>
      this.year() !== this.currentYear && this.isSelectable(this.currentYear)
  );

  protected select(year: number) {
    if (this.isSelectable(year)) {
      this.yearChange.emit(year);
    }
  }

  private isSelectable(year: number): boolean {
    const min = this.min();
    const max = this.max();
    return (min === null || year >= min) && (max === null || year <= max);
  }
}
