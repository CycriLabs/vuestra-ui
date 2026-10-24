import { computed, inject, Injectable } from '@angular/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { DeskBookingDto } from '@eam-js/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@eam-js/persons/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { today } from './desk-booking-model';
import { MockDeskBookings } from './mock-desk-bookings';

const I18N = 'persons.myDeskBookings';

/**
 * The upcoming desk bookings of the current person across organizations, on
 * mock data until attached to the API (#495).
 */
@Injectable()
export class MyDeskBookingsStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly mockBookings = inject(MockDeskBookings);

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

  readonly bookingsQuery = injectQuery(() => {
    // the mock bookings belong to the first organization
    const organizationId = this.organizationsQuery.data()?.data[0]?.id ?? '';
    return {
      queryKey: DESK_BOOKINGS_KEYS.mine(),
      queryFn: async () => {
        const data = this.mockBookings.mine(organizationId, today());
        return {
          data,
          meta: {
            count: data.length,
            filterCount: data.length,
            totalCount: data.length,
          },
        };
      },
      enabled: !!organizationId,
    };
  });
  readonly bookings = computed(() => this.bookingsQuery.data()?.data ?? []);

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: async (bookingId: string) =>
      this.mockBookings.cancel(bookingId),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.cancelled` });
      this.queryClient.invalidateQueries({
        queryKey: DESK_BOOKINGS_KEYS.all(),
      });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.cancel`,
        message: error.message,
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
