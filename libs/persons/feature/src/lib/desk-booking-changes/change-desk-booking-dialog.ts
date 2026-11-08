import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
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
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectQuery, QueryClient } from '@vuestra/core/http';
import {
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
} from '@vuestra/core/i18n';
import {
  DeskBookingChangeDto,
  DeskBookingDto,
  DeskBookingSlot,
  DeskBookingSlotMapping,
  FreeDeskDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKING_SETTINGS_KEYS,
  DESK_BOOKINGS_KEYS,
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
} from '@vuestra/persons/data-access';
import { addDays, parseISO, startOfDay } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import {
  bookingErrorMessage,
  DESK_BOOKING_SLOTS,
  isoDate,
} from '../desk-booking/desk-booking-model';

const I18N = 'persons.deskBookingChanges';
/** How far ahead admins and owners move bookings; the upper bound of the backend. */
const MAX_DAYS = 365;

export interface ChangeDeskBookingDialogData {
  booking: DeskBookingDto;
  /** Admins and owners change bookings of others, without the booking window. */
  asAdmin: boolean;
}

interface ChangeModel {
  date: Date | null;
  slot: DeskBookingSlot;
  deskId: string | null;
}

interface DeskOption {
  value: string;
  label: string;
}

/**
 * Moves a booking to another date, slot or desk. The desks are the free ones
 * of that date and slot across the organization's floor plans, plus the
 * current desk. The backend checks the booking rules again and its reasons are
 * shown in the dialog.
 */
@Component({
  selector: 'change-desk-booking-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DatePicker,
    DialogImports,
    FormFieldImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    SelectButtonImports,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.deskBookingChanges'"
      [formRoot]="form"
    >
      <div icon="edit_calendar" vx-dialog-title>
        {{ t('change.title', { desk: data.booking.deskNumber }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error(); as error) {
            <vx-notification-box type="error">{{ error }}</vx-notification-box>
          }

          <vx-form-field>
            <label for="change-desk-booking-date" vxLabel>
              {{ t('change.date') }}
            </label>
            <vx-date-picker
              id="change-desk-booking-date"
              [dateFilter]="bookable"
              [formField]="form.date"
            />
          </vx-form-field>

          <vx-form-field>
            <span id="change-desk-booking-slot-label" vxLabel>
              {{ t('change.slot') }}
            </span>
            <vx-select-button
              aria-labelledby="change-desk-booking-slot-label"
              class="flex-wrap"
              id="change-desk-booking-slot"
              [formField]="form.slot"
            >
              @for (slot of slots; track slot) {
                <vx-select-button-option [value]="slot">
                  {{ slotLabel(slot) | transloco }}
                </vx-select-button-option>
              }
            </vx-select-button>
          </vx-form-field>

          <vx-form-field>
            <label for="change-desk-booking-desk" vxLabel>
              {{ t('change.desk') }}
            </label>
            <vx-select
              bindLabel="label"
              bindValue="value"
              id="change-desk-booking-desk"
              [clearable]="false"
              [formField]="form.deskId"
              [items]="deskOptions()"
              [loading]="freeDesksQuery.isFetching()"
            />
            <vx-hint>{{ t('change.deskHint') }}</vx-hint>
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('change.close') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>save</vx-icon> {{ t('change.save') }}
        </button>
      </div>
    </form>
  `,
})
export class ChangeDeskBookingDialog {
  protected readonly data = inject<ChangeDeskBookingDialogData>(DIALOG_DATA);
  protected readonly dialogRef =
    inject<DialogRef<DeskBookingChangeDto | undefined>>(DialogRef);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly settingsService = inject(DeskBookingSettingsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  protected readonly slots = DESK_BOOKING_SLOTS;
  private readonly booking = this.data.booking;

  private readonly settingsQuery = injectQuery(() => ({
    queryKey: DESK_BOOKING_SETTINGS_KEYS.organization(
      this.booking.organizationId
    ),
    queryFn: () =>
      lastValueFrom(this.settingsService.read(this.booking.organizationId)),
    enabled: !this.data.asAdmin,
  }));

  private readonly today = startOfDay(new Date());
  /** The last date the booking can be moved to: the window, or a year for admins. */
  private readonly lastDate = computed(() =>
    addDays(
      this.today,
      this.data.asAdmin
        ? MAX_DAYS
        : (this.settingsQuery.data()?.windowDays ?? MAX_DAYS)
    )
  );
  // [min] and [max] are reserved for the field state of [formField]
  protected readonly bookable = (date: Date) =>
    date >= this.today && date <= this.lastDate();

  protected readonly model = signal<ChangeModel>({
    date: parseISO(this.booking.date),
    slot: this.booking.slot,
    deskId: this.booking.deskId,
  });

  /** A failed save: the violated booking rules, or the message of the error. */
  protected readonly error = signal<string | null>(null);

  protected readonly freeDesksQuery = injectQuery(() => {
    const { date, slot } = this.model();
    const request = {
      date: date ? isoDate(date) : '',
      slot,
      // a booking moves to a desk of its own type only
      ...(this.booking.deskType && this.booking.deskType !== 'DESK'
        ? { type: this.booking.deskType }
        : {}),
      ...(this.data.asAdmin ? { personId: this.booking.person.id } : {}),
    };
    return {
      queryKey: DESK_BOOKINGS_KEYS.freeDesks(
        this.booking.organizationId,
        request
      ),
      queryFn: () =>
        lastValueFrom(
          this.deskBookingsService.freeDesks(
            this.booking.organizationId,
            request
          )
        ),
      enabled: !!date,
    };
  });

  /** The current desk first, then the free desks of the date and slot. */
  protected readonly deskOptions = computed<DeskOption[]>(() => {
    const current: DeskOption = {
      value: this.booking.deskId,
      label: this.transloco.translate(`${I18N}.change.currentDesk`, {
        desk: this.booking.deskNumber,
        floorPlan: this.booking.floorPlanName,
      }),
    };
    const free = (this.freeDesksQuery.data() ?? [])
      .filter(desk => desk.deskId !== this.booking.deskId)
      .map(desk => ({ value: desk.deskId, label: deskLabel(desk) }));
    return [current, ...free];
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.date);
      required(schemaPath.deskId);
    },
    {
      submission: {
        action: async fields => {
          const { date, slot, deskId } = fields().value();
          if (!date || !deskId) {
            return undefined;
          }
          this.error.set(null);
          try {
            const change = await lastValueFrom(
              this.deskBookingsService.update(
                this.booking.id,
                createPayload({ deskId, date: isoDate(date), slot })
              )
            );
            this.queryClient.invalidateQueries({
              queryKey: DESK_BOOKINGS_KEYS.all(),
            });
            this.toastService.success({ message: `${I18N}.change.changed` });
            this.dialogRef.close(change);
          } catch (error: unknown) {
            this.error.set(
              error instanceof ApiError
                ? bookingErrorMessage(error, key =>
                    this.transloco.translate(key)
                  )
                : error instanceof Error
                  ? error.message
                  : ''
            );
          }
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected slotLabel(slot: DeskBookingSlot): string {
    return DeskBookingSlotMapping[slot];
  }
}

/** E.g. "A-12 · HQ, 2nd floor". */
function deskLabel(desk: FreeDeskDto): string {
  const place = [desk.floorPlanName, desk.floorName].filter(Boolean).join(', ');
  return `${desk.number} · ${place}`;
}
