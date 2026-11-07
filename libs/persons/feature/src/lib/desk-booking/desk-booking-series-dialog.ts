import {
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  max,
  min,
  required,
  validate,
} from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { Tag } from '@vuestra/components/tag';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  DAYS_OF_WEEK,
  DeskBookingFrequency,
  DeskBookingFrequencyMapping,
  DeskBookingOccurrenceDto,
  DeskBookingRecurrenceDto,
  DeskBookingSeriesDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
} from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
} from '@vuestra/persons/data-access';
import { parseISO, startOfDay } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import {
  bookingErrorMessage,
  DESK_BOOKING_SLOTS,
  violationMessage,
} from './desk-booking-model';
import {
  initialSeries,
  isBookable,
  lastSeriesDate,
  MAX_INTERVAL,
  SeriesModel,
  toRecurrence,
} from './desk-booking-series-model';

const I18N = 'persons.deskBookingSeries';
const FREQUENCIES: DeskBookingFrequency[] = ['WEEKLY', 'DAILY'];

export interface DeskBookingSeriesDialogData {
  organizationId: string;
  deskId: string;
  deskNumber: string;
  floorPlanName: string;
  /** ISO date of the first possible occurrence: the date shown on the page. */
  startDate: string;
  slot: DeskBookingSlot;
  /** How many days ahead of today the series may reach. */
  horizonDays: number;
  /** The employee an admin or owner books for; the current person without. */
  personId?: string | null;
  personName?: string | null;
}

/**
 * Books a desk as a series: slot, daily or weekly on weekdays, every N days or
 * weeks, until an end date within the series horizon. "Check dates" lists
 * every date with the reasons it cannot be booked; "Book" then books the
 * valid ones. Changing the input asks to check the dates again.
 */
@Component({
  selector: 'desk-booking-series-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DatePicker,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    SelectButtonImports,
    Tag,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBookingSeries'">
      <div icon="event_repeat" vx-dialog-title>
        {{ t('title', { number: data.deskNumber }) }}
      </div>

      <form [formRoot]="form">
        <div vx-dialog-content>
          <div class="flex flex-col gap-4">
            <p class="text-muted-foreground text-sm">
              {{
                data.personName
                  ? t('introFor', {
                      floorPlan: data.floorPlanName,
                      start: startLabel,
                      name: data.personName,
                    })
                  : t('intro', {
                      floorPlan: data.floorPlanName,
                      start: startLabel,
                    })
              }}
            </p>

            <vx-form-field>
              <span id="desk-booking-series-slot-label" vxLabel>
                {{ t('slot') }}
              </span>
              <vx-select-button
                aria-labelledby="desk-booking-series-slot-label"
                class="flex-wrap"
                id="desk-booking-series-slot"
                [formField]="form.slot"
              >
                @for (slot of slots; track slot) {
                  <vx-select-button-option [value]="slot">
                    {{ slotLabel(slot) | transloco }}
                  </vx-select-button-option>
                }
              </vx-select-button>
            </vx-form-field>

            <div class="grid gap-3 sm:grid-cols-2">
              <vx-form-field>
                <span id="desk-booking-series-frequency-label" vxLabel>
                  {{ t('frequency') }}
                </span>
                <vx-select-button
                  aria-labelledby="desk-booking-series-frequency-label"
                  id="desk-booking-series-frequency"
                  [formField]="form.frequency"
                >
                  @for (frequency of frequencies; track frequency) {
                    <vx-select-button-option [value]="frequency">
                      {{ frequencyLabel(frequency) | transloco }}
                    </vx-select-button-option>
                  }
                </vx-select-button>
              </vx-form-field>

              <vx-form-field>
                <label for="desk-booking-series-interval" vxLabel>
                  {{
                    model().frequency === 'WEEKLY'
                      ? t('intervalWeeks')
                      : t('intervalDays')
                  }}
                </label>
                <input
                  id="desk-booking-series-interval"
                  step="1"
                  type="number"
                  vxInput
                  [formField]="form.interval"
                />
              </vx-form-field>
            </div>

            @if (model().frequency === 'WEEKLY') {
              <vx-form-field>
                <span id="desk-booking-series-weekdays-label" vxLabel>
                  {{ t('weekdays') }}
                </span>
                <vx-select-button
                  aria-labelledby="desk-booking-series-weekdays-label"
                  class="flex-wrap"
                  id="desk-booking-series-weekdays"
                  multiple
                  [formField]="form.weekdays"
                >
                  @for (day of days; track day) {
                    <vx-select-button-option
                      [attr.aria-label]="
                        'persons.floorPlanDialog.weekdays.' + day | transloco
                      "
                      [value]="day"
                    >
                      {{
                        'persons.floorPlanDialog.weekdaysShort.' + day
                          | transloco
                      }}
                    </vx-select-button-option>
                  }
                </vx-select-button>
              </vx-form-field>
            }

            <vx-form-field>
              <label for="desk-booking-series-end" vxLabel>
                {{ t('endDate') }}
              </label>
              <vx-date-picker
                id="desk-booking-series-end"
                [dateFilter]="withinHorizon"
                [formField]="form.endDate"
              />
              <vx-hint>
                {{ t('endDateHint', { days: data.horizonDays }) }}
              </vx-hint>
            </vx-form-field>

            @if (occurrences(); as occurrences) {
              <section
                class="flex flex-col gap-2 border-t pt-4"
                data-test="series-preview"
                [attr.aria-label]="t('preview')"
              >
                <h3 class="text-sm font-medium">
                  {{
                    t('previewSummary', {
                      bookable: bookable().length,
                      total: occurrences.length,
                    })
                  }}
                </h3>
                <ul class="flex max-h-72 flex-col gap-1 overflow-y-auto">
                  @for (occurrence of occurrences; track occurrence.date) {
                    <li
                      class="flex items-start gap-2 rounded-md border px-3 py-2 text-sm"
                      data-occurrence
                    >
                      <span class="w-36 shrink-0 tabular-nums">
                        {{ dateLabel(occurrence.date) }}
                      </span>
                      @if (isBookable(occurrence)) {
                        <vx-tag variant="success">{{ t('bookable') }}</vx-tag>
                      } @else {
                        <div class="flex min-w-0 flex-col gap-1">
                          <vx-tag class="self-start" variant="warning">
                            {{ t('notBookable') }}
                          </vx-tag>
                          <span class="text-muted-foreground">
                            {{ reasons(occurrence) }}
                          </span>
                        </div>
                      }
                    </li>
                  }
                </ul>
              </section>
            }
          </div>
        </div>

        <div align="end" vx-dialog-actions>
          <button
            type="button"
            variant="outline"
            vx-button
            (click)="dialogRef.close()"
          >
            {{ t('close') }}
          </button>
          @if (occurrences()) {
            <button
              type="button"
              vx-button
              [disabled]="!bookable().length || createMutation.isPending()"
              [loading]="createMutation.isPending()"
              (click)="book()"
            >
              <vx-icon>event_available</vx-icon>
              {{ t('book', { count: bookable().length }) }}
            </button>
          } @else {
            <button
              type="submit"
              vx-button
              [disabled]="form().submitting()"
              [loading]="form().submitting()"
            >
              <vx-icon>fact_check</vx-icon> {{ t('check') }}
            </button>
          }
        </div>
      </form>
    </ng-container>
  `,
})
export class DeskBookingSeriesDialog {
  protected readonly data = inject<DeskBookingSeriesDialogData>(DIALOG_DATA);
  protected readonly dialogRef =
    inject<DialogRef<DeskBookingSeriesDto | undefined>>(DialogRef);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);

  protected readonly slots = DESK_BOOKING_SLOTS;
  protected readonly frequencies = FREQUENCIES;
  protected readonly days = DAYS_OF_WEEK;
  protected readonly isBookable = isBookable;

  protected readonly startLabel = this.localeService.localizeDate(
    parseISO(this.data.startDate),
    undefined,
    { dateStyle: 'medium' }
  );

  private readonly start = startOfDay(parseISO(this.data.startDate));
  private readonly last = lastSeriesDate(this.data.horizonDays);
  // [min] and [max] are reserved for the field state of [formField]
  protected readonly withinHorizon = (date: Date) =>
    date >= this.start && date <= this.last;

  protected readonly model = signal<SeriesModel>(
    initialSeries(this.data.startDate, this.data.slot, this.data.horizonDays)
  );

  private readonly recurrence = computed(() =>
    toRecurrence(
      this.model(),
      this.data.deskId,
      this.data.startDate,
      this.data.personId
    )
  );

  /** The checked dates; cleared whenever the input changes. */
  protected readonly occurrences = linkedSignal<
    DeskBookingRecurrenceDto | null,
    DeskBookingOccurrenceDto[] | null
  >({
    source: this.recurrence,
    computation: () => null,
  });

  protected readonly bookable = computed(() =>
    (this.occurrences() ?? []).filter(isBookable)
  );

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.endDate);
      required(schemaPath.interval);
      min(schemaPath.interval, 1);
      max(schemaPath.interval, MAX_INTERVAL);
      validate(schemaPath.weekdays, ({ value, valueOf }) =>
        valueOf(schemaPath.frequency) === 'WEEKLY' && !value().length
          ? {
              kind: 'no-weekday',
              message: this.transloco.translate(
                'persons.deskBooking.bookingErrors.SERIES_WEEKDAYS_REQUIRED'
              ),
            }
          : undefined
      );
      validate(schemaPath.endDate, ({ value }) => {
        const end = value();
        return end && (end < this.start || end > this.last)
          ? {
              kind: 'outside-horizon',
              message: this.transloco.translate(`${I18N}.endDateOutside`),
            }
          : undefined;
      });
    },
    {
      submission: {
        action: async () => {
          const recurrence = this.recurrence();
          if (!recurrence) {
            return undefined;
          }
          try {
            const occurrences = await lastValueFrom(
              this.deskBookingsService.previewSeries(
                this.data.organizationId,
                recurrence
              )
            );
            this.occurrences.set(occurrences);
          } catch (error: unknown) {
            this.reportError(`${I18N}.errors.check`, error);
          }
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly createMutation = injectMutation(() => ({
    mutationFn: (recurrence: DeskBookingRecurrenceDto) =>
      lastValueFrom(
        this.deskBookingsService.createSeries(
          this.data.organizationId,
          createPayload(recurrence)
        )
      ),
    onSuccess: (series: DeskBookingSeriesDto) => {
      this.queryClient.invalidateQueries({
        queryKey: DESK_BOOKINGS_KEYS.all(),
      });
      const skipped = series.skipped?.length ?? 0;
      this.toastService.success({
        message: skipped ? `${I18N}.bookedWithSkipped` : `${I18N}.booked`,
        params: { booked: series.occurrences.length, skipped },
      });
      this.dialogRef.close(series);
    },
    onError: (error: unknown) => this.reportError(`${I18N}.errors.book`, error),
  }));

  protected book() {
    const recurrence = this.recurrence();
    if (recurrence) {
      this.createMutation.mutate(recurrence);
    }
  }

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }

  protected frequencyLabel(frequency: DeskBookingFrequency): string {
    return DeskBookingFrequencyMapping[frequency];
  }

  protected dateLabel(date: string): string {
    return this.localeService.localizeDate(parseISO(date), undefined, {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  protected reasons(occurrence: DeskBookingOccurrenceDto): string {
    return occurrence.violations
      .map(violation =>
        violationMessage(violation, key => this.transloco.translate(key))
      )
      .join(' ');
  }

  private reportError(title: string, error: unknown) {
    this.toastService.error({
      title,
      message:
        error instanceof ApiError
          ? bookingErrorMessage(error, key => this.transloco.translate(key))
          : error instanceof Error
            ? error.message
            : '',
    });
  }
}
