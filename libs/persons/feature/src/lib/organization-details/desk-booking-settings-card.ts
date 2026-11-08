import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import {
  FieldTree,
  form,
  FormField,
  FormRoot,
  max,
  min,
  readonly,
  required,
  ValidationError,
} from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Switch } from '@vuestra/components/switch';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  DeskBookingSettingsDto,
  OrganizationDto,
  UpdateDeskBookingSettingsDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKING_SETTINGS_KEYS,
  DESK_BOOKINGS_KEYS,
  DeskBookingSettingsApiService,
} from '@vuestra/persons/data-access';
import { lastValueFrom } from 'rxjs';

const I18N = 'persons.deskBookingSettings';

/** Upper bounds of the backend. */
export const MAX_DAYS = 365;
export const MAX_UPCOMING_BOOKINGS = 999;
export const MIN_ROOM_DURATION_MINUTES = 15;
export const MAX_ROOM_DURATION_MINUTES = 1440;

type SettingsModel = Required<UpdateDeskBookingSettingsDto>;
type NumberField =
  | 'windowDays'
  | 'maxUpcomingBookings'
  | 'maxUpcomingParkingBookings'
  | 'roomMaxDurationMinutes'
  | 'cancellationCutoffDays'
  | 'seriesHorizonDays';
const NUMBER_FIELDS: readonly NumberField[] = [
  'windowDays',
  'maxUpcomingBookings',
  'maxUpcomingParkingBookings',
  'roomMaxDurationMinutes',
  'cancellationCutoffDays',
  'seriesHorizonDays',
];
const FIELDS: readonly (keyof SettingsModel)[] = [
  ...NUMBER_FIELDS,
  'recurringBookingsEnabled',
  'bookerNamesVisible',
  'presenceReportEnabled',
];

function minimumOf(field: NumberField): number {
  if (field === 'seriesHorizonDays') return 1;
  if (field === 'roomMaxDurationMinutes') return MIN_ROOM_DURATION_MINUTES;
  return 0;
}

function toModel(settings: DeskBookingSettingsDto | undefined): SettingsModel {
  return {
    windowDays: settings?.windowDays ?? 14,
    maxUpcomingBookings: settings?.maxUpcomingBookings ?? 0,
    maxUpcomingParkingBookings: settings?.maxUpcomingParkingBookings ?? 0,
    roomMaxDurationMinutes: settings?.roomMaxDurationMinutes ?? 240,
    cancellationCutoffDays: settings?.cancellationCutoffDays ?? 0,
    recurringBookingsEnabled: settings?.recurringBookingsEnabled ?? true,
    seriesHorizonDays: settings?.seriesHorizonDays ?? 90,
    bookerNamesVisible: settings?.bookerNamesVisible ?? true,
    presenceReportEnabled: settings?.presenceReportEnabled ?? true,
  };
}

/**
 * The desk booking policies of an organization: how far ahead desks can be
 * booked, how many upcoming desk and parking space bookings a person may
 * have, how long meeting rooms can be booked, until when bookings can be
 * cancelled, and whether and how far ahead desks can be booked as series.
 * Admins and owners of an active organization edit them, everyone
 * else sees them read-only.
 */
@Component({
  selector: 'organization-desk-booking-settings',
  imports: [
    FormField,
    FormRoot,
    ApiErrorBox,
    Button,
    CardImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    Switch,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskBookingSettings'"
      class="gap-4 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title>{{ t('title') }}</vx-card-title>
        <vx-card-subtitle>{{ t('subtitle') }}</vx-card-subtitle>
      </vx-card-header>

      @if (settingsQuery.isError()) {
        <vx-card-content class="px-4">
          <vx-api-error-box [query]="settingsQuery" />
        </vx-card-content>
      } @else {
        <form class="flex flex-col gap-4" [formRoot]="form">
          <vx-card-content class="grid gap-3 px-4 md:grid-cols-3">
            <vx-form-field>
              <label for="desk-booking-window-days" vxLabel>
                {{ t('windowDays') }}
              </label>
              <input
                id="desk-booking-window-days"
                step="1"
                type="number"
                vxInput
                [formField]="form.windowDays"
              />
              <vx-hint>{{ t('windowDaysHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="desk-booking-max-upcoming" vxLabel>
                {{ t('maxUpcomingBookings') }}
              </label>
              <input
                id="desk-booking-max-upcoming"
                step="1"
                type="number"
                vxInput
                [formField]="form.maxUpcomingBookings"
              />
              <vx-hint>{{ t('maxUpcomingBookingsHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="desk-booking-max-upcoming-parking" vxLabel>
                {{ t('maxUpcomingParkingBookings') }}
              </label>
              <input
                id="desk-booking-max-upcoming-parking"
                step="1"
                type="number"
                vxInput
                [formField]="form.maxUpcomingParkingBookings"
              />
              <vx-hint>{{ t('maxUpcomingParkingBookingsHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="desk-booking-room-max-duration" vxLabel>
                {{ t('roomMaxDurationMinutes') }}
              </label>
              <input
                id="desk-booking-room-max-duration"
                step="15"
                type="number"
                vxInput
                [formField]="form.roomMaxDurationMinutes"
              />
              <vx-hint>{{ t('roomMaxDurationMinutesHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="desk-booking-cancellation-cutoff" vxLabel>
                {{ t('cancellationCutoffDays') }}
              </label>
              <input
                id="desk-booking-cancellation-cutoff"
                step="1"
                type="number"
                vxInput
                [formField]="form.cancellationCutoffDays"
              />
              <vx-hint>{{ t('cancellationCutoffDaysHint') }}</vx-hint>
            </vx-form-field>
          </vx-card-content>

          <vx-card-content class="grid gap-3 px-4 md:grid-cols-3">
            <vx-form-field class="md:col-span-2">
              <div class="flex items-center gap-2">
                <vx-switch
                  id="desk-booking-recurring"
                  [formField]="form.recurringBookingsEnabled"
                />
                <label for="desk-booking-recurring" vxLabel>
                  {{ t('recurringBookingsEnabled') }}
                </label>
              </div>
              <vx-hint>{{ t('recurringBookingsEnabledHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="desk-booking-series-horizon" vxLabel>
                {{ t('seriesHorizonDays') }}
              </label>
              <input
                id="desk-booking-series-horizon"
                step="1"
                type="number"
                vxInput
                [formField]="form.seriesHorizonDays"
              />
              <vx-hint>{{ t('seriesHorizonDaysHint') }}</vx-hint>
            </vx-form-field>
          </vx-card-content>

          <vx-card-content class="grid gap-3 px-4 md:grid-cols-2">
            <vx-form-field>
              <div class="flex items-center gap-2">
                <vx-switch
                  id="desk-booking-booker-names"
                  [formField]="form.bookerNamesVisible"
                />
                <label for="desk-booking-booker-names" vxLabel>
                  {{ t('bookerNamesVisible') }}
                </label>
              </div>
              <vx-hint>{{ t('bookerNamesVisibleHint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <div class="flex items-center gap-2">
                <vx-switch
                  id="desk-booking-presence-report"
                  [formField]="form.presenceReportEnabled"
                />
                <label for="desk-booking-presence-report" vxLabel>
                  {{ t('presenceReportEnabled') }}
                </label>
              </div>
              <vx-hint>{{ t('presenceReportEnabledHint') }}</vx-hint>
            </vx-form-field>
          </vx-card-content>

          @if (canManage()) {
            <vx-card-footer class="justify-end px-4">
              <button
                type="submit"
                vx-button
                [disabled]="form().submitting() || settingsQuery.isPending()"
                [loading]="form().submitting()"
              >
                <vx-icon>save</vx-icon> {{ t('save') }}
              </button>
            </vx-card-footer>
          } @else if (organization().status === 'ARCHIVED') {
            <vx-card-footer class="px-4">
              <span class="text-muted-foreground text-sm">
                {{ t('archivedHint') }}
              </span>
            </vx-card-footer>
          }
        </form>
      }
    </vx-card>
  `,
})
export class DeskBookingSettingsCard {
  private readonly settingsService = inject(DeskBookingSettingsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);

  readonly organization = input.required<OrganizationDto>();
  private readonly organizationId = computed(() => this.organization().id);

  /** Admins and owners edit the settings of active organizations. */
  protected readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      organization.status === 'ACTIVE' && organization.myRole !== 'EMPLOYEE'
    );
  });

  protected readonly settingsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: DESK_BOOKING_SETTINGS_KEYS.organization(id),
      queryFn: () => lastValueFrom(this.settingsService.read(id)),
    };
  });

  private readonly updateMutation = injectMutation(() => ({
    mutationFn: (settings: SettingsModel) =>
      lastValueFrom(
        this.settingsService.update(
          this.organizationId(),
          createPayload(settings)
        )
      ),
    onSuccess: (settings: DeskBookingSettingsDto) => {
      this.queryClient.setQueryData(
        DESK_BOOKING_SETTINGS_KEYS.organization(this.organizationId()),
        settings
      );
      // the availability reports the window and the limits
      this.queryClient.invalidateQueries({
        queryKey: DESK_BOOKINGS_KEYS.all(),
      });
      this.toastService.success({ message: `${I18N}.notifications.saved` });
    },
  }));

  /** The stored settings until edited; reset whenever they are read again. */
  protected readonly model = linkedSignal(() =>
    toModel(this.settingsQuery.data())
  );

  protected readonly form = form(
    this.model,
    schemaPath => {
      for (const field of NUMBER_FIELDS) {
        required(schemaPath[field]);
        min(schemaPath[field], minimumOf(field));
        readonly(schemaPath[field], () => !this.canManage());
      }
      readonly(schemaPath.recurringBookingsEnabled, () => !this.canManage());
      readonly(schemaPath.bookerNamesVisible, () => !this.canManage());
      readonly(schemaPath.presenceReportEnabled, () => !this.canManage());
      // the horizon only matters while recurring bookings are allowed
      readonly(
        schemaPath.seriesHorizonDays,
        ({ valueOf }) =>
          !this.canManage() || !valueOf(schemaPath.recurringBookingsEnabled)
      );
      max(schemaPath.seriesHorizonDays, MAX_DAYS);
      max(schemaPath.windowDays, MAX_DAYS);
      max(schemaPath.cancellationCutoffDays, MAX_DAYS);
      max(schemaPath.maxUpcomingBookings, MAX_UPCOMING_BOOKINGS);
      max(schemaPath.maxUpcomingParkingBookings, MAX_UPCOMING_BOOKINGS);
      max(schemaPath.roomMaxDurationMinutes, MAX_ROOM_DURATION_MINUTES);
    },
    {
      submission: {
        action: async (
          fields: FieldTree<SettingsModel>
        ): Promise<ValidationError.WithOptionalFieldTree[] | undefined> => {
          try {
            await this.updateMutation.mutateAsync(fields().value());
            return undefined;
          } catch (error: unknown) {
            return this.fieldErrors(error, fields);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  /**
   * Shows rejected values at their fields; anything else as a toast.
   */
  private fieldErrors(
    error: unknown,
    fields: FieldTree<SettingsModel>
  ): ValidationError.WithOptionalFieldTree[] | undefined {
    const details = error instanceof ApiError ? error.details : [];
    const errors = details
      .filter(detail => FIELDS.includes(detail.source as keyof SettingsModel))
      .map(detail => ({
        kind: 'server',
        message: detail.message,
        fieldTree: fields[detail.source as keyof SettingsModel],
      }));
    if (!errors.length) {
      this.toastService.error({
        title: `${I18N}.errors.save`,
        message: error instanceof Error ? error.message : '',
      });
      return undefined;
    }
    return errors;
  }
}
