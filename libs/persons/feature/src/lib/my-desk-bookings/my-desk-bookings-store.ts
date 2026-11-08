import { computed, inject, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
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
  DeskBookingSlot,
  DESK_TYPES,
  DeskType,
  DeskBookingStatus,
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
import { debounceTime, lastValueFrom, Observable, skip } from 'rxjs';
import {
  bookingErrorMessage,
  canCancel,
  DESK_BOOKING_SLOTS,
  lastCancellationDate,
} from '../desk-booking/desk-booking-model';

export const PATH_PARAM_BOOKING_STATUS = 'status';

/** Path segments of the tabs, by status. */
export const BOOKING_STATUS_PATHS: Record<DeskBookingStatus, string> = {
  UPCOMING: 'upcoming',
  COMPLETED: 'completed',
};

/** Query parameters of the filter bar and the table. */
export const MY_DESK_BOOKINGS_PARAMS = {
  organization: 'organization',
  from: 'from',
  to: 'to',
  slot: 'slot',
  type: 'type',
  search: 'search',
  page: 'page',
  pageSize: 'pageSize',
} as const;

const I18N = 'persons.myDeskBookings';
const SEARCH_DEBOUNCE = 300;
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

  readonly organization = linkedQueryParam<string>(
    MY_DESK_BOOKINGS_PARAMS.organization
  );
  /** ISO date, inclusive. */
  readonly from = linkedQueryParam<string>(MY_DESK_BOOKINGS_PARAMS.from);
  /** ISO date, inclusive. */
  readonly to = linkedQueryParam<string>(MY_DESK_BOOKINGS_PARAMS.to);
  readonly slot = linkedQueryParam<DeskBookingSlot | null>(
    MY_DESK_BOOKINGS_PARAMS.slot,
    {
      parse: value =>
        DESK_BOOKING_SLOTS.includes(value as DeskBookingSlot)
          ? (value as DeskBookingSlot)
          : null,
    }
  );
  readonly type = linkedQueryParam<DeskType | null>(
    MY_DESK_BOOKINGS_PARAMS.type,
    {
      parse: value =>
        DESK_TYPES.includes(value as DeskType) ? (value as DeskType) : null,
    }
  );
  readonly search = linkedQueryParam<string>(MY_DESK_BOOKINGS_PARAMS.search);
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

  /** What is typed into the search field; applied debounced. */
  readonly searchInput = signal(this.search() ?? '');

  readonly hasFilters = computed(
    () =>
      !!this.organization() ||
      !!this.from() ||
      !!this.to() ||
      !!this.slot() ||
      !!this.type() ||
      !!this.search()
  );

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

  private readonly params = computed<MyDeskBookingsRequestParamDto>(() => {
    const organization = this.organization();
    const slot = this.slot();
    const pageSize = this.pageSize();
    return {
      status: this.status(),
      from: this.from() || undefined,
      to: this.to() || undefined,
      organization: organization ? [organization] : undefined,
      slot: slot ? [slot] : undefined,
      type: this.type() ? [this.type() as DeskType] : undefined,
      search: this.search() || undefined,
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

  constructor() {
    toObservable(this.searchInput)
      .pipe(skip(1), debounceTime(SEARCH_DEBOUNCE))
      .subscribe(search => this.setFilter(this.search, search.trim()));
  }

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

  setOrganization(organization: string | null) {
    this.setFilter(this.organization, organization);
  }

  setFrom(from: string | null) {
    this.setFilter(this.from, from);
  }

  setTo(to: string | null) {
    this.setFilter(this.to, to);
  }

  setSlot(slot: DeskBookingSlot | null) {
    this.setFilter(this.slot, slot);
  }

  setType(type: DeskType | null) {
    this.setFilter(this.type, type);
  }

  clearFilters() {
    this.organization.set(null);
    this.from.set(null);
    this.to.set(null);
    this.slot.set(null);
    this.type.set(null);
    this.search.set(null);
    this.searchInput.set('');
    this.pageParam.set(null);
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

  /** Changing a filter shows its first page. */
  private setFilter<T>(
    param: { set: (value: T | null) => void },
    value: T | null
  ) {
    param.set(value || null);
    this.pageParam.set(null);
  }
}
