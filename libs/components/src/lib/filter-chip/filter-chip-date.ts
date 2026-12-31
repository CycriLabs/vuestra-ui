import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { injectLocale } from '@vuestra/core/l10n';
import { Button } from '../button';
import { DatePickerCalendar } from '../date-picker/date-picker-calendar';
import {
  DATE_PICKER_POPUP_CLASS,
  DATE_PICKER_POSITIONS,
  provideHostDirectionality,
} from '../date-picker/date-picker-field';
import { DateRange } from '../date-picker/date-utils';
import { FilterChip } from './filter-chip';

let nextId = 0;

/**
 * A filter chip that opens a calendar to pick a day, or a range of days with
 * `selectionMode="range"`. A range applies once both ends are picked. Shows
 * the picked day or range in the chip.
 *
 * @example
 * <vx-filter-chip-date label="Due" [(date)]="due" />
 * <vx-filter-chip-date label="Created" selectionMode="range" [(range)]="created" />
 */
@Component({
  selector: 'vx-filter-chip-date',
  imports: [
    Button,
    CdkConnectedOverlay,
    CdkTrapFocus,
    DatePickerCalendar,
    FilterChip,
    TranslocoPipe,
  ],
  template: `
    <button
      #trigger
      aria-haspopup="dialog"
      vx-filter-chip
      [active]="active()"
      [attr.aria-controls]="expanded() ? popupId : null"
      [attr.aria-expanded]="expanded()"
      (click)="expanded() ? close() : open()"
    >
      {{ label() }}
      @if (summary(); as summary) {
        <span class="font-medium">{{ summary }}</span>
      }
    </button>
    <ng-template
      [cdkConnectedOverlay]="{
        origin: host,
        usePopover: 'inline',
        positions: positions,
        viewportMargin: 8,
      }"
      [cdkConnectedOverlayDisableClose]="true"
      [cdkConnectedOverlayOpen]="expanded()"
      (detach)="close()"
      (overlayOutsideClick)="close()"
    >
      <div
        aria-modal="true"
        cdkTrapFocus
        data-test="popup"
        role="dialog"
        [attr.aria-label]="label()"
        [class]="popupClass"
        [id]="popupId"
        (keydown.escape)="$event.stopPropagation(); close(true)"
      >
        @if (selectionMode() === 'range') {
          <vx-date-picker-calendar
            selectionMode="range"
            [range]="draft()"
            (rangeChange)="draft.set($event)"
            (selectionDone)="applyRange()"
          />
        } @else {
          <vx-date-picker-calendar
            [selected]="date()"
            (selectedChange)="date.set($event)"
            (selectionDone)="close(true)"
          />
        }
        @if (active() && clearable()) {
          <button size="sm" variant="none" vx-button (click)="clear()">
            {{ 'filterChip.clear' | transloco }}
          </button>
        }
      </div>
    </ng-template>
  `,
  providers: [provideHostDirectionality()],
  host: { class: 'inline-flex' },
})
export class FilterChipDate {
  // the chip is a component, so its element is read explicitly
  private readonly trigger = viewChild.required('trigger', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly calendar = viewChild(DatePickerCalendar);
  private readonly locale = injectLocale();
  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Name of the filter, e.g. "Created". */
  readonly label = input.required<string>();
  readonly selectionMode = input<'single' | 'range'>('single');
  /** The picked day in the single selection mode. */
  readonly date = model<Date | null>(null);
  /** The picked range in the range selection mode. */
  readonly range = model<DateRange | null>(null);
  /** Offers to clear a picked value; off for a default value. */
  readonly clearable = input(true, { transform: booleanAttribute });

  protected readonly popupId = `vx-filter-chip-date-${nextId++}`;
  protected readonly popupClass = DATE_PICKER_POPUP_CLASS;
  protected readonly positions = DATE_PICKER_POSITIONS;
  protected readonly expanded = signal(false);
  /** The range while it is picked; applied once it is complete. */
  protected readonly draft = signal<DateRange | null>(null);

  protected readonly active = computed(() =>
    this.selectionMode() === 'range'
      ? !!(this.range()?.start || this.range()?.end)
      : !!this.date()
  );

  protected readonly summary = computed(() => {
    const format = new Intl.DateTimeFormat(this.locale(), {
      dateStyle: 'medium',
    });
    if (this.selectionMode() !== 'range') {
      const date = this.date();
      return date ? format.format(date) : '';
    }
    const { start, end } = this.range() ?? {};
    if (start && end) {
      return format.formatRange(start, end);
    }
    return start
      ? `${format.format(start)} –`
      : end
        ? `– ${format.format(end)}`
        : '';
  });

  constructor() {
    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => this.calendar()?.focusActiveCell());
      }
    });
  }

  protected open() {
    this.draft.set(this.range());
    this.expanded.set(true);
  }

  protected close(refocus = false) {
    if (!this.expanded()) {
      return;
    }
    this.expanded.set(false);
    if (refocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected applyRange() {
    const draft = this.draft();
    if (draft?.start && draft.end) {
      this.range.set(draft);
    }
    this.close(true);
  }

  protected clear() {
    if (this.selectionMode() === 'range') {
      this.range.set(null);
    } else {
      this.date.set(null);
    }
    this.close(true);
  }
}
