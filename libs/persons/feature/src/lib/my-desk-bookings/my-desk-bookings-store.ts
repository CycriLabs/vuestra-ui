import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  dateRangeFilter,
  filterState,
  searchFilter,
  selectFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { TableState } from '@vuestra/components/table';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  DeskBookingDto,
  DeskBookingSlotMapping,
  DeskBookingStatus,
  DESK_TYPES,
  DeskTypeMapping,
  MyDeskBookingsRequestParamDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKING_SETTINGS_KEYS,
  DESK_BOOKINGS_KEYS,
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { injectParams, linkedQueryParam } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import {
  bookingErrorMessage,
  canCancel,
  DESK_BOOKING_SLOTS,
  isoDate,
  lastCancellationDate,
} from '../desk-booking/desk-booking-model';

export const PATH_PARAM_BOOKING_STATUS = 'status';

/** Path segments of the tabs, by status. */
export const BOOKING_STATUS_PATHS: Record<DeskBookingStatus, string> = {
  UPCOMING: 'upcoming',
  COMPLETED: 'completed',
};

/** Query parameters of the table; the filters keep their keys. */
export const MY_DESK_BOOKINGS_PARAMS = {
  page: 'page',
  pageSize: 'pageSize',
} as const;

const I18N = 'persons.myDeskBookings';
const DEFAULT_PAGE_SIZE = 25;

/**
 * The own desk bookings across organizations, upcoming or completed by the
 * path, filtered and paged by the query parameters.
 */
@Injectable()
export class MyDeskBookingsStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsRepository = inject(OrganizationsRepository);
  private readonly transloco = inject(TranslocoService);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly settingsService = inject(DeskBookingSettingsApiService);

  private readonly statusParam = injectParams(PATH_PARAM_BOOKING_STATUS);
  /** Completed for its path segment, upcoming otherwise. */
  readonly status = computed<DeskBookingStatus>(() =>
    this.statusParam() === BOOKING_STATUS_PATHS.COMPLETED
      ? 'COMPLETED'
      : 'UPCOMING'
  );

  // set(null) removes the parameter, but leaves null in the signal
  private readonly pageParam = linkedQueryParam<number>(
    MY_DESK_BOOKINGS_PARAMS.page,
    { parse: value => Number(value) }
  );
  private readonly pageSizeParam = linkedQueryParam<number>(
    MY_DESK_BOOKINGS_PARAMS.pageSize,
    { parse: value => Number(value) }
  );
  /** The first page is 1. */
  readonly page = computed(() => Math.max(1, this.pageParam() || 1));
  readonly pageSize = computed(() => this.pageSizeParam() || DEFAULT_PAGE_SIZE);

  /** All organizations, to name the organization of past bookings as well. */
  readonly organizationsQuery = injectQuery(() => ({
    ...this.organizationsRepository.organizations(),
  }));
  readonly organizations = computed(() => this.organizationsQuery.data() ?? []);
  private readonly organizationsById = computed(
    () =>
      new Map(
        this.organizations().map(organization => [
          organization.id,
          organization,
        ])
      )
  );

  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  /** The filters of the bar; a change shows the first page. */
  readonly filters = filterState(
    {
      search: searchFilter({
        label: `${I18N}.filter.search`,
        placeholder: `${I18N}.filter.searchPlaceholder`,
      }),
      organization: selectFilter({
        label: `${I18N}.filter.organization`,
        options: () =>
          this.organizations().map(organization => ({
            value: organization.id,
            label: organization.name,
          })),
        hidden: () => this.organizations().length < 2,
      }),
      date: dateRangeFilter({ label: `${I18N}.filter.date` }),
      slot: selectFilter({
        label: `${I18N}.filter.slot`,
        options: () =>
          this.translatedOptions(DESK_BOOKING_SLOTS, DeskBookingSlotMapping),
        values: DESK_BOOKING_SLOTS,
      }),
      type: selectFilter({
        label: `${I18N}.filter.type`,
        options: () => this.translatedOptions(DESK_TYPES, DeskTypeMapping),
        values: DESK_TYPES,
      }),
    },
    { onChange: () => this.pageParam.set(null) }
  );

  private readonly params = computed<MyDeskBookingsRequestParamDto>(() => {
    const { search, organization, date, slot, type } = this.filters.value();
    const pageSize = this.pageSize();
    return {
      status: this.status(),
      from: date?.start ? isoDate(date.start) : undefined,
      to: date?.end ? isoDate(date.end) : undefined,
      organization: organization ? [organization] : undefined,
      slot: slot ? [slot] : undefined,
      type: type ? [type] : undefined,
      search: search || undefined,
      $top: pageSize,
      $skip: (this.page() - 1) * pageSize,
    };
  });

  readonly bookingsQuery = injectQuery(() => {
    const params = this.params();
    return {
      queryKey: DESK_BOOKINGS_KEYS.mine(params),
      queryFn: () => lastValueFrom(this.deskBookingsService.mine(params)),
      placeholderData: keepPreviousData,
    };
  });
  readonly bookings = computed(() => this.bookingsQuery.data()?.data ?? []);
  readonly total = computed(
    () => this.bookingsQuery.data()?.meta.totalCount ?? 0
  );

  /** The organizations of the listed upcoming bookings, sorted. */
  private readonly bookingOrganizations = computed(() =>
    this.status() === 'UPCOMING'
      ? [
          ...new Set(this.bookings().map(booking => booking.organizationId)),
        ].sort()
      : []
  );

  /** Cancellation cutoff in days of the organizations of the bookings. */
  readonly cutoffsQuery = injectQuery(() => {
    const organizationIds = this.bookingOrganizations();
    return {
      queryKey: [
        ...DESK_BOOKING_SETTINGS_KEYS.all(),
        'cutoffs',
        organizationIds,
      ] as const,
      queryFn: async () =>
        new Map(
          await Promise.all(
            organizationIds.map(
              async id =>
                [
                  id,
                  (await lastValueFrom(this.settingsService.read(id)))
                    .cancellationCutoffDays,
                ] as const
            )
          )
        ),
      enabled: organizationIds.length > 0,
    };
  });

  private cutoffDays(booking: DeskBookingDto): number {
    return this.cutoffsQuery.data()?.get(booking.organizationId) ?? 0;
  }

  /** Whether the cancellation cutoff of the organization has not passed. */
  canCancel(booking: DeskBookingDto): boolean {
    return canCancel(booking.date, this.cutoffDays(booking));
  }

  /** The last day the booking could be cancelled (ISO date). */
  lastCancellationDate(booking: DeskBookingDto): string {
    return lastCancellationDate(booking.date, this.cutoffDays(booking));
  }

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
    return this.organizationsById().get(booking.organizationId)?.name ?? '–';
  }

  /**
   * Upcoming bookings of active organizations can be shown on the plan and
   * cancelled; archived organizations are read-only.
   */
  /** Upcoming own bookings; attended meeting rooms belong to their booker. */
  isEditable(booking: DeskBookingDto): boolean {
    return (
      !booking.attending &&
      this.status() === 'UPCOMING' &&
      this.organizationsById().get(booking.organizationId)?.status === 'ACTIVE'
    );
  }

  setTableState(state: TableState) {
    this.pageParam.set(state.pageIndex > 1 ? state.pageIndex : null);
    this.pageSizeParam.set(
      state.pageSize !== DEFAULT_PAGE_SIZE ? state.pageSize : null
    );
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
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

  /** The options with their translations, again when the language changes. */
  private translatedOptions<T extends string>(
    values: readonly T[],
    mapping: Record<T, string>
  ): FilterOption<T>[] {
    this.lang();
    return values.map(value => ({
      value,
      label: this.transloco.translate(mapping[value]),
    }));
  }
}
