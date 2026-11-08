import { Component, computed, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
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
import { Select } from '@vuestra/components/select';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DeskAvailabilityDto,
  minutesOf,
  ROOM_BOOKING_STEP_MINUTES,
  ROOM_BOOKING_TITLE_MAX_LENGTH,
  timeOf,
  timeOptions,
  toHourMinute,
} from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
} from '@vuestra/persons/data-access';
import { parseISO } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import { bookingErrorMessage, isoDate } from './desk-booking-model';
import {
  exceedsCapacity,
  rangeProblem,
  TimeRange,
} from './room-timeline-model';

const I18N = 'persons.roomBooking';

/** An employee to invite. */
export interface RoomAttendeeOption {
  personId: string;
  name: string;
}

/** The meeting room booking to change. */
export interface RoomBookingChange {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  attendeeIds: string[];
}

export interface RoomBookingDialogData {
  organizationId: string;
  /** The room with its bookings on `date`, to avoid overlaps before saving. */
  room: Pick<DeskAvailabilityDto, 'deskId' | 'number' | 'capacity'> &
    Partial<Pick<DeskAvailabilityDto, 'bookings' | 'active' | 'type'>>;
  floorPlanName: string;
  /** ISO date of the meeting. */
  date: string;
  /** Opening hours of the floor plan, `HH:mm` or `HH:mm:ss`. */
  opensAt: string;
  closesAt: string;
  /** The longest meeting in minutes. */
  maxMinutes: number;
  range: TimeRange;
  /** Employees to invite; the person booked for is left out. */
  employees: RoomAttendeeOption[];
  /** The booking to change or cancel; a new one without. */
  booking?: RoomBookingChange | null;
  /** The employee an admin or owner books for; the current person without. */
  personId?: string | null;
  personName?: string | null;
  /** Bookable days, e.g. without closures. */
  dateFilter?: (date: Date) => boolean;
}

/** What the dialog did. */
export type RoomBookingResult = 'booked' | 'changed' | 'cancelled';

interface RoomBookingModel {
  date: Date | null;
  startTime: string;
  endTime: string;
  title: string;
  attendeeIds: string[];
}

/**
 * Books a meeting room for a time range within the opening hours of its floor
 * plan, in steps of 15 minutes up to the longest duration, with a title and
 * attendees from the employees; changes or cancels an existing booking.
 */
@Component({
  selector: 'room-booking-dialog',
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
    Select,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.roomBooking'">
      <div icon="meeting_room" vx-dialog-title>
        {{
          t(data.booking ? 'changeTitle' : 'title', {
            number: data.room.number,
          })
        }}
      </div>

      <form [formRoot]="form">
        <div vx-dialog-content>
          <div class="flex flex-col gap-4">
            <p class="text-muted-foreground text-sm" data-test="room-summary">
              {{ data.floorPlanName }}
              @if (data.room.capacity) {
                · {{ t('capacity', { capacity: data.room.capacity }) }}
              }
              · {{ t('hours', { from: opensAt, to: closesAt }) }}
            </p>
            @if (data.personName) {
              <p class="text-muted-foreground text-sm">
                {{ t('bookingFor', { name: data.personName }) }}
              </p>
            }

            <vx-form-field>
              <label for="room-booking-title" vxLabel>{{ t('meeting') }}</label>
              <input
                id="room-booking-title"
                vxInput
                [formField]="form.title"
                [placeholder]="t('meetingPlaceholder')"
              />
            </vx-form-field>

            <vx-form-field>
              <label for="room-booking-date" vxLabel>{{ t('date') }}</label>
              <vx-date-picker
                id="room-booking-date"
                [dateFilter]="dateFilter"
                [formField]="form.date"
              />
            </vx-form-field>

            <div class="grid gap-3 sm:grid-cols-2">
              <vx-form-field>
                <label for="room-booking-start" vxLabel>{{ t('start') }}</label>
                <vx-select
                  id="room-booking-start"
                  [clearable]="false"
                  [formField]="form.startTime"
                  [items]="startTimes"
                />
              </vx-form-field>
              <vx-form-field>
                <label for="room-booking-end" vxLabel>{{ t('end') }}</label>
                <vx-select
                  id="room-booking-end"
                  [clearable]="false"
                  [formField]="form.endTime"
                  [items]="endTimes()"
                />
                <vx-hint>
                  {{ t('maxDuration', { duration: maxDuration }) }}
                </vx-hint>
              </vx-form-field>
            </div>

            <vx-form-field>
              <label for="room-booking-attendees" vxLabel>
                {{ t('attendees') }}
              </label>
              <vx-select
                bindLabel="name"
                bindValue="personId"
                id="room-booking-attendees"
                [formField]="form.attendeeIds"
                [items]="data.employees"
                [multiple]="true"
                [placeholder]="t('noAttendees')"
              />
              <vx-hint>{{ t('attendeesHint') }}</vx-hint>
            </vx-form-field>
          </div>
        </div>
        <div class="justify-between" vx-dialog-actions>
          <div>
            @if (data.booking) {
              <button
                data-test="cancel-room-booking"
                type="button"
                variant="destructive"
                vx-button
                [disabled]="busy()"
                [loading]="cancelMutation.isPending()"
                (click)="onCancelBooking()"
              >
                <vx-icon>event_busy</vx-icon> {{ t('cancelBooking') }}
              </button>
            }
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              variant="outline"
              vx-button
              (click)="dialogRef.close()"
            >
              {{ t('close') }}
            </button>
            <button
              data-test="save-room-booking"
              type="submit"
              vx-button
              [disabled]="busy()"
              [loading]="form().submitting()"
            >
              <vx-icon>event_available</vx-icon>
              {{ t(data.booking ? 'save' : 'book') }}
            </button>
          </div>
        </div>
      </form>
    </ng-container>
  `,
})
export class RoomBookingDialog {
  protected readonly data = inject<RoomBookingDialogData>(DIALOG_DATA);
  protected readonly dialogRef =
    inject<DialogRef<RoomBookingResult | undefined>>(DialogRef);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  protected readonly opensAt = toHourMinute(this.data.opensAt);
  protected readonly closesAt = toHourMinute(this.data.closesAt);
  /** E.g. "4 h" or "90 min". */
  protected readonly maxDuration =
    this.data.maxMinutes % 60
      ? `${this.data.maxMinutes} min`
      : `${this.data.maxMinutes / 60} h`;
  protected readonly startTimes = timeOptions(
    this.opensAt,
    timeOf(minutesOf(this.closesAt) - ROOM_BOOKING_STEP_MINUTES)
  );
  // [min] and [max] are reserved for the field state of [formField]
  protected readonly dateFilter = (date: Date) =>
    this.data.dateFilter ? this.data.dateFilter(date) : true;

  protected readonly model = signal<RoomBookingModel>({
    date: parseISO(this.data.date),
    startTime: toHourMinute(
      this.data.booking?.startTime ?? this.data.range.startTime
    ),
    endTime: toHourMinute(
      this.data.booking?.endTime ?? this.data.range.endTime
    ),
    title: this.data.booking?.title ?? '',
    attendeeIds: [...(this.data.booking?.attendeeIds ?? [])],
  });

  /** The ends after the start up to the closing time. */
  protected readonly endTimes = computed(() =>
    timeOptions(
      timeOf(minutesOf(this.model().startTime) + ROOM_BOOKING_STEP_MINUTES),
      this.closesAt
    )
  );

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.date);
      required(schemaPath.startTime);
      required(schemaPath.endTime);
      // translated once the title is checked; the dictionary loads lazily
      validate(schemaPath.title, ({ value }) =>
        value().trim()
          ? undefined
          : {
              kind: 'required',
              message: this.transloco.translate(
                'persons.deskBooking.bookingErrors.ROOM_TITLE_REQUIRED'
              ),
            }
      );
      maxLength(schemaPath.title, ROOM_BOOKING_TITLE_MAX_LENGTH);
      validate(schemaPath.endTime, ({ value, valueOf }) => {
        const date = valueOf(schemaPath.date);
        // other bookings of the room are only known on the day shown
        const sameDay = !!date && isoDate(date) === this.data.date;
        const problem = rangeProblem(
          { startTime: valueOf(schemaPath.startTime), endTime: value() },
          this.data.maxMinutes,
          sameDay && this.data.room.bookings
            ? (this.data.room as DeskAvailabilityDto)
            : null,
          this.data.booking?.id
        );
        return problem
          ? {
              kind: `range-${problem}`,
              message: this.transloco.translate(`${I18N}.problems.${problem}`, {
                duration: this.maxDuration,
              }),
            }
          : undefined;
      });
      validate(schemaPath.attendeeIds, ({ value }) =>
        exceedsCapacity(value().length, this.data.room.capacity)
          ? {
              kind: 'capacity',
              message: this.transloco.translate(`${I18N}.problems.capacity`, {
                capacity: this.data.room.capacity,
              }),
            }
          : undefined
      );
    },
    {
      submission: {
        action: async () => {
          await this.save();
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (bookingId: string) =>
      lastValueFrom(this.deskBookingsService.cancel(bookingId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.cancelled` });
      this.invalidate();
      this.dialogRef.close('cancelled');
    },
    onError: (error: ApiError) =>
      this.reportError(`${I18N}.errors.cancel`, error),
  }));

  protected readonly busy = computed(
    () => this.form().submitting() || this.cancelMutation.isPending()
  );

  protected onCancelBooking() {
    const booking = this.data.booking;
    if (booking) this.cancelMutation.mutate(booking.id);
  }

  private async save() {
    const { date, startTime, endTime, title, attendeeIds } = this.model();
    const booking = {
      deskId: this.data.room.deskId,
      date: date ? isoDate(date) : this.data.date,
      startTime,
      endTime,
      title: title.trim(),
      attendeeIds,
    };
    const change = this.data.booking;
    try {
      if (change) {
        await lastValueFrom(
          this.deskBookingsService.update(change.id, createPayload(booking))
        );
      } else {
        await lastValueFrom(
          this.deskBookingsService.book(
            this.data.organizationId,
            createPayload({
              ...booking,
              ...(this.data.personId ? { personId: this.data.personId } : {}),
            })
          )
        );
      }
    } catch (error: unknown) {
      this.reportError(
        `${I18N}.errors.${change ? 'change' : 'book'}`,
        error as ApiError
      );
      return;
    }
    this.toastService.success({
      message: `${I18N}.notifications.${change ? 'changed' : 'booked'}`,
    });
    this.invalidate();
    this.dialogRef.close(change ? 'changed' : 'booked');
  }

  private invalidate() {
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
  }

  private reportError(title: string, error: ApiError) {
    this.toastService.error({
      title,
      message:
        error instanceof ApiError
          ? bookingErrorMessage(error, key => this.transloco.translate(key))
          : String(error),
    });
  }
}
