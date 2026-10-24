import { computed, inject, Injectable } from '@angular/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { TranslocoService } from '@eam-js/core/i18n';
import { DeskBookingDto } from '@eam-js/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@eam-js/persons/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { bookingErrorMessage } from './desk-booking-model';

const I18N = 'persons.myDeskBookings';

/**
 * The upcoming desk bookings of the current person across organizations.
 */
@Injectable()
export class MyDeskBookingsStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly transloco = inject(TranslocoService);
  private readonly deskBookingsService = inject(DeskBookingsApiService);

  /** The organizations, to name the organization of each booking. */
  readonly organizationsQuery = injectQuery(() => ({
    queryKey: ORGANIZATIONS_KEYS.list('ACTIVE'),
    queryFn: () => lastValueFrom(this.organizationsService.list('ACTIVE')),
  }));
  private readonly organizationNames = computed(
    () =>
      new Map(
        (this.organizationsQuery.data()?.data ?? []).map(organization => [
          organization.id,
          organization.name,
        ])
      )
  );

  readonly bookingsQuery = injectQuery(() => ({
    queryKey: DESK_BOOKINGS_KEYS.mine(),
    queryFn: () => lastValueFrom(this.deskBookingsService.mine()),
  }));
  readonly bookings = computed(() => this.bookingsQuery.data()?.data ?? []);

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (bookingId: string) =>
      lastValueFrom(this.deskBookingsService.cancel(bookingId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.cancelled` });
      this.queryClient.invalidateQueries({
        queryKey: DESK_BOOKINGS_KEYS.all(),
      });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.cancel`,
        message: bookingErrorMessage(error, key =>
          this.transloco.translate(key)
        ),
      }),
  }));

  organizationName(booking: DeskBookingDto): string {
    return this.organizationNames().get(booking.organizationId) ?? '–';
  }

  /** Asks to confirm cancelling the booking; emits once confirmed. */
  confirmCancel(
    booking: DeskBookingDto,
    params: Record<string, unknown>
  ): Observable<boolean> {
    return this.confirmationService
      .open({
        title: `${I18N}.cancelConfirmation.title`,
        message: `${I18N}.cancelConfirmation.message`,
        params: { desk: booking.deskNumber, ...params },
      })
      .pipe(truthy());
  }

  cancel(booking: DeskBookingDto) {
    this.cancelMutation.mutate(booking.id);
  }
}
