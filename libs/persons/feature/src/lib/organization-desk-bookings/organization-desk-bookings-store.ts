import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import {
  dateRangeFilter,
  filterState,
  searchFilter,
  selectFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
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
  DeskBookingSlotMapping,
  DeskBookingStatus,
  DESK_TYPES,
  DeskTypeMapping,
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
import { lastValueFrom, map, Observable } from 'rxjs';
import { saveFile } from '../desk-booking-changes/save-file';
import {
  bookingErrorMessage,
  DESK_BOOKING_SLOTS,
  isoDate,
  personName,
} from '../desk-booking/desk-booking-model';
import {
  BOOKING_STATUS_PATHS,
  PATH_PARAM_BOOKING_STATUS,
} from '../my-desk-bookings/my-desk-bookings-store';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';

/** Query parameters of the table; the filters keep their keys. */
export const ORGANIZATION_DESK_BOOKINGS_PARAMS = {
  page: 'page',
  pageSize: 'pageSize',
} as const;

const I18N = 'persons.organizationDeskBookings';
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
    const floorPlanId = this.filters.value().floorPlan ?? '';
    return {
      queryKey: FLOOR_PLANS_KEYS.floorPlan(id, floorPlanId),
      queryFn: () =>
        lastValueFrom(this.floorPlansService.read(id, floorPlanId)),
      enabled: this.isAdmin() && !!floorPlanId,
    };
  });
  readonly desks = computed(() =>
    this.filters.value().floorPlan
      ? (this.floorPlanQuery.data()?.desks ?? [])
      : []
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

  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  /**
   * The filters of the bar; a change shows the first page, and changing the
   * floor plan clears the desk of the previous one.
   */
  readonly filters = filterState(
    {
      search: searchFilter({
        label: `${I18N}.filter.search`,
        placeholder: `${I18N}.filter.searchPlaceholder`,
      }),
      person: selectFilter({
        label: `${I18N}.filter.person`,
        options: () =>
          this.employees().map(employee => ({
            value: employee.personId,
            label: personName(employee),
          })),
        searchable: true,
      }),
      floorPlan: selectFilter({
        label: `${I18N}.filter.floorPlan`,
        options: () =>
          this.floorPlans().map(floorPlan => ({
            value: floorPlan.id,
            label: `${floorPlan.name} · ${floorPlan.building}`,
          })),
      }),
      desk: selectFilter({
        label: `${I18N}.filter.desk`,
        options: (): FilterOption<string>[] =>
          this.desks().map(desk => ({ value: desk.id, label: desk.number })),
        searchable: true,
        // the desks are those of the floor plan
        hidden: (): boolean => !this.filters.value().floorPlan,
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
    {
      onChange: (changed: readonly string[]): void => {
        if (changed.includes('floorPlan')) {
          this.filters.set({ desk: null });
        }
        this.pageParam.set(null);
      },
    }
  );

  readonly params = computed<OrganizationDeskBookingsRequestParamDto>(() => {
    const { search, person, floorPlan, desk, date, slot, type } =
      this.filters.value();
    const pageSize = this.pageSize();
    return {
      status: this.status(),
      from: date?.start ? isoDate(date.start) : undefined,
      to: date?.end ? isoDate(date.end) : undefined,
      floorPlan: list(floorPlan),
      desk: list(desk),
      person: list(person),
      slot: list(slot),
      type: list(type),
      search: search || undefined,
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

function list<T>(value: T | null | undefined): T[] | undefined {
  return value ? [value] : undefined;
}
