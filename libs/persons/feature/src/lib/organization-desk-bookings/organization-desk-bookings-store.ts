import { computed, inject, Injectable, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { TableState } from '@vuestra/components/table';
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
  OrganizationDeskBookingsRequestParamDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
  EMPLOYEES_KEYS,
  EmployeesApiService,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { injectParams, linkedQueryParam } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { debounceTime, lastValueFrom, map, Observable, skip } from 'rxjs';
import { saveFile } from '../desk-booking-changes/save-file';
import {
  bookingErrorMessage,
  DESK_BOOKING_SLOTS,
} from '../desk-booking/desk-booking-model';
import {
  BOOKING_STATUS_PATHS,
  PATH_PARAM_BOOKING_STATUS,
} from '../my-desk-bookings/my-desk-bookings-store';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';

/** Query parameters of the filter bar and the table. */
export const ORGANIZATION_DESK_BOOKINGS_PARAMS = {
  floorPlan: 'floorPlan',
  desk: 'desk',
  person: 'person',
  from: 'from',
  to: 'to',
  slot: 'slot',
  type: 'type',
  search: 'search',
  page: 'page',
  pageSize: 'pageSize',
} as const;

const I18N = 'persons.organizationDeskBookings';
const SEARCH_DEBOUNCE = 300;
const DEFAULT_PAGE_SIZE = 25;
/** Employees offered by the person filter. */
const MAX_EMPLOYEES = 500;

/**
 * All desk bookings of an organization for its admins and owners, upcoming or
 * completed by the path, filtered and paged by the query parameters. Upcoming
 * bookings of active organizations can be cancelled; the filtered bookings
 * can be exported as CSV.
 */
@Injectable()
export class OrganizationDeskBookingsStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly transloco = inject(TranslocoService);
  private readonly organizationsRepository = inject(OrganizationsRepository);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly floorPlansService = inject(FloorPlansApiService);
  private readonly employeesService = inject(EmployeesApiService);

  readonly organizationId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map(params => params.get(PATH_PARAM_ORGANIZATION_ID) ?? '')
    ),
    { initialValue: '' }
  );

  private readonly statusParam = injectParams(PATH_PARAM_BOOKING_STATUS);
  /** Completed for its path segment, upcoming otherwise. */
  readonly status = computed<DeskBookingStatus>(() =>
    this.statusParam() === BOOKING_STATUS_PATHS.COMPLETED
      ? 'COMPLETED'
      : 'UPCOMING'
  );

  readonly floorPlan = linkedQueryParam<string>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.floorPlan
  );
  readonly desk = linkedQueryParam<string>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.desk
  );
  readonly person = linkedQueryParam<string>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.person
  );
  /** ISO date, inclusive. */
  readonly from = linkedQueryParam<string>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.from
  );
  /** ISO date, inclusive. */
  readonly to = linkedQueryParam<string>(ORGANIZATION_DESK_BOOKINGS_PARAMS.to);
  readonly slot = linkedQueryParam<DeskBookingSlot | null>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.slot,
    {
      parse: value =>
        DESK_BOOKING_SLOTS.includes(value as DeskBookingSlot)
          ? (value as DeskBookingSlot)
          : null,
    }
  );
  readonly type = linkedQueryParam<DeskType | null>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.type,
    {
      parse: value =>
        DESK_TYPES.includes(value as DeskType) ? (value as DeskType) : null,
    }
  );
  readonly search = linkedQueryParam<string>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.search
  );
  // set(null) removes the parameter, but leaves null in the signal
  private readonly pageParam = linkedQueryParam<number>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.page,
    { parse: value => Number(value) }
  );
  private readonly pageSizeParam = linkedQueryParam<number>(
    ORGANIZATION_DESK_BOOKINGS_PARAMS.pageSize,
    { parse: value => Number(value) }
  );
  /** The first page is 1. */
  readonly page = computed(() => Math.max(1, this.pageParam() || 1));
  readonly pageSize = computed(() => this.pageSizeParam() || DEFAULT_PAGE_SIZE);

  /** What is typed into the search field; applied debounced. */
  readonly searchInput = signal(this.search() ?? '');

  readonly hasFilters = computed(
    () =>
      !!this.floorPlan() ||
      !!this.desk() ||
      !!this.person() ||
      !!this.from() ||
      !!this.to() ||
      !!this.slot() ||
      !!this.type() ||
      !!this.search()
  );

  readonly organizationsQuery = injectQuery(() => ({
    ...this.organizationsRepository.organizations(),
  }));
  readonly organization = computed(() =>
    this.organizationsQuery
      .data()
      ?.find(organization => organization.id === this.organizationId())
  );
  /** Whether the current person may see the bookings of the organization. */
  readonly isAdmin = computed(() => {
    const role = this.organization()?.myRole;
    return !!role && role !== 'EMPLOYEE';
  });

  readonly floorPlansQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.floorPlansService.list(id)),
      enabled: this.isAdmin(),
    };
  });
  readonly floorPlans = computed(() => this.floorPlansQuery.data()?.data ?? []);

  /** The selected floor plan with its desks, for the desk filter. */
  readonly floorPlanQuery = injectQuery(() => {
    const id = this.organizationId();
    const floorPlanId = this.floorPlan() ?? '';
    return {
      queryKey: FLOOR_PLANS_KEYS.floorPlan(id, floorPlanId),
      queryFn: () =>
        lastValueFrom(this.floorPlansService.read(id, floorPlanId)),
      enabled: this.isAdmin() && !!floorPlanId,
    };
  });
  readonly desks = computed(() =>
    this.floorPlan() ? (this.floorPlanQuery.data()?.desks ?? []) : []
  );

  readonly employeesQuery = injectQuery(() => {
    const id = this.organizationId();
    const params = { includeFormer: true, $top: MAX_EMPLOYEES };
    return {
      queryKey: EMPLOYEES_KEYS.list(id, params),
      queryFn: () => lastValueFrom(this.employeesService.list(id, params)),
      enabled: this.isAdmin(),
    };
  });
  readonly employees = computed(() => this.employeesQuery.data()?.data ?? []);

  readonly params = computed<OrganizationDeskBookingsRequestParamDto>(() => {
    const pageSize = this.pageSize();
    return {
      status: this.status(),
      from: this.from() || undefined,
      to: this.to() || undefined,
      floorPlan: list(this.floorPlan()),
      desk: list(this.desk()),
      person: list(this.person()),
      slot: list(this.slot()),
      type: list(this.type()),
      search: this.search() || undefined,
      $top: pageSize,
      $skip: (this.page() - 1) * pageSize,
    };
  });

  readonly bookingsQuery = injectQuery(() => {
    const id = this.organizationId();
    const params = this.params();
    return {
      queryKey: DESK_BOOKINGS_KEYS.organization(id, params),
      queryFn: () =>
        lastValueFrom(
          this.deskBookingsService.organizationBookings(id, params)
        ),
      enabled: this.isAdmin(),
      placeholderData: keepPreviousData,
    };
  });
  readonly bookings = computed(() => this.bookingsQuery.data()?.data ?? []);
  readonly total = computed(
    () => this.bookingsQuery.data()?.meta.totalCount ?? 0
  );

  /** Upcoming bookings of active organizations can be cancelled. */
  readonly canCancel = computed(
    () =>
      this.status() === 'UPCOMING' && this.organization()?.status === 'ACTIVE'
  );

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (bookingId: string) =>
      lastValueFrom(this.deskBookingsService.cancel(bookingId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.cancelled` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.cancel`,
        message: bookingErrorMessage(error, key =>
          this.transloco.translate(key)
        ),
      }),
  }));

  readonly exportMutation = injectMutation(() => ({
    mutationFn: (params: OrganizationDeskBookingsRequestParamDto) =>
      lastValueFrom(
        this.deskBookingsService.export(this.organizationId(), params)
      ),
    onSuccess: (csv: Blob) => saveFile(csv, 'desk-bookings.csv'),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.export`,
        message: error.message,
      }),
  }));

  constructor() {
    toObservable(this.searchInput)
      .pipe(skip(1), debounceTime(SEARCH_DEBOUNCE))
      .subscribe(search => this.setFilter(this.search, search.trim()));
  }

  /** Changing the floor plan clears the desk of the previous one. */
  setFloorPlan(floorPlan: string | null) {
    this.desk.set(null);
    this.setFilter(this.floorPlan, floorPlan);
  }

  setDesk(desk: string | null) {
    this.setFilter(this.desk, desk);
  }

  setPerson(person: string | null) {
    this.setFilter(this.person, person);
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
    for (const param of [
      this.floorPlan,
      this.desk,
      this.person,
      this.from,
      this.to,
      this.search,
    ]) {
      param.set(null);
    }
    this.slot.set(null);
    this.type.set(null);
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

  /** Downloads all bookings of the current filters as CSV. */
  export() {
    this.exportMutation.mutate(this.params());
  }

  /** Asks to confirm cancelling the booking of the person; emits once confirmed. */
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

function list<T>(value: T | null | undefined): T[] | undefined {
  return value ? [value] : undefined;
}
