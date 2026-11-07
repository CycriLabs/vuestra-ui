import { inject, Injectable, Injector } from '@angular/core';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { DeskBookingChangeDto, DeskBookingDto } from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
} from '@vuestra/persons/data-access';
import { lastValueFrom, Observable } from 'rxjs';
import { bookingErrorMessage } from '../desk-booking/desk-booking-model';
import {
  CancelScope,
  CancelScopeDialog,
  CancelScopeDialogData,
} from './cancel-scope-dialog';
import {
  ChangeDeskBookingDialog,
  ChangeDeskBookingDialogData,
} from './change-desk-booking-dialog';
import { saveFile } from './save-file';

const I18N = 'persons.deskBookingChanges';

/**
 * Actions on listed bookings shared by "My bookings" and the organization's
 * bookings: change a booking, cancel a whole series and download bookings and
 * series as calendar files. Provided by the list components.
 */
@Injectable()
export class DeskBookingActions {
  private readonly dialogService = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  readonly cancelSeriesMutation = injectMutation(() => ({
    mutationFn: (seriesId: string) =>
      lastValueFrom(this.deskBookingsService.cancelSeries(seriesId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.seriesCancelled` });
      this.queryClient.invalidateQueries({
        queryKey: DESK_BOOKINGS_KEYS.all(),
      });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.cancelSeries`,
        message: bookingErrorMessage(error, key =>
          this.transloco.translate(key)
        ),
      }),
  }));

  readonly downloadMutation = injectMutation(() => ({
    mutationFn: ({ booking, series }: { booking: DeskBookingDto; series: boolean }) =>
      lastValueFrom(
        series && booking.seriesId
          ? this.deskBookingsService.seriesCalendar(booking.seriesId)
          : this.deskBookingsService.bookingCalendar(booking.id)
      ).then(blob => ({ blob, booking, series })),
    onSuccess: ({ blob, booking, series }) =>
      saveFile(
        blob,
        series
          ? `desk-${booking.deskNumber}-series.ics`
          : `desk-${booking.deskNumber}-${booking.date}.ics`
      ),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.download`,
        message: error.message,
      }),
  }));

  /** Moves the booking to another date, slot or desk. */
  change(
    booking: DeskBookingDto,
    asAdmin: boolean
  ): Observable<DeskBookingChangeDto | undefined> {
    return this.dialogService.open<
      DeskBookingChangeDto | undefined,
      ChangeDeskBookingDialogData
    >(ChangeDeskBookingDialog, {
      injector: this.injector,
      data: { booking, asAdmin },
    }).closed;
  }

  /** Asks whether to cancel only the booking or its whole series. */
  chooseCancelScope(
    data: CancelScopeDialogData
  ): Observable<CancelScope | undefined> {
    return this.dialogService.open<
      CancelScope | undefined,
      CancelScopeDialogData
    >(CancelScopeDialog, { injector: this.injector, data }).closed;
  }

  /** Cancels the upcoming dates of the series that can still be cancelled. */
  cancelSeries(seriesId: string) {
    this.cancelSeriesMutation.mutate(seriesId);
  }

  /** Saves the booking, or with `series` its whole series, as calendar file. */
  download(booking: DeskBookingDto, series = false) {
    this.downloadMutation.mutate({ booking, series });
  }
}
