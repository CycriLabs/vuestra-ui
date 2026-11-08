import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiError, injectQuery } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  DESK_TYPES,
  DeskBookingSlot,
  DeskType,
  minutesOf,
  timeOf,
  timeOptions,
} from '@vuestra/persons/api';
import {
  DESK_BOOKING_SETTINGS_KEYS,
  DESK_BOOKINGS_KEYS,
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  DeskPropertiesRepository,
  EMPLOYEES_KEYS,
  EmployeesApiService,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import {
  fromPropertyFilterParams,
  PROPERTY_FILTER_PARAM_PREFIX,
  PropertyFilters,
  toPropertyFilterParams,
} from '@vuestra/properties/api';
import { propertyErrorMessages } from '@vuestra/properties/shared';
import { lastValueFrom, map } from 'rxjs';
import {
  bookingErrorMessage,
  clampDate,
  DESK_BOOKING_SLOTS,
  lastBookableDate,
  today,
} from '../desk-booking/desk-booking-model';
import { DESK_BOOKING_PARAMS } from '../desk-booking/desk-booking-store';
import { typeOf, typesOf } from '../desk-booking/desk-types';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { groupFreeDesks } from './find-desk-model';

const DEFAULT_WINDOW_DAYS = 14;
/** How far ahead admins search for others; the upper bound of the backend. */
const MAX_WINDOW_DAYS = 365;
/** Employees offered to search for. */
const MAX_EMPLOYEES = 500;
/** The meeting searched for without times in the URL. */
const DEFAULT_START = '09:00';
/** The last end of a meeting on a day. */
const LAST_END = '23:45';

/** Query parameters of the room search, besides those of the booking page. */
export const FIND_ROOM_PARAMS = {
  start: 'start',
  end: 'end',
  capacity: 'capacity',
} as const;

const TIMES = timeOptions();
/** Meetings start before the last end. */
export const START_TIMES = TIMES.slice(0, -1);

/**
 * The free desk search of an organization: desk type, date, slot, the
 * employee admins search for and the property filters live in the query
 * parameters, the same ones the booking page uses.
 */
@Injectable()
export class FindDeskStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly settingsService = inject(DeskBookingSettingsApiService);
  private readonly employeesService = inject(EmployeesApiService);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly deskProperties = inject(DeskPropertiesRepository);
  private readonly floorPlansService = inject(FloorPlansApiService);

  readonly organizationId = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get(PATH_PARAM_ORGANIZATION_ID) ?? '')
    ),
    { initialValue: '' }
  );
  private readonly params = toSignal(
    this.route.queryParamMap.pipe(
      map(
        (params): Record<string, string | null> =>
          Object.fromEntries(params.keys.map(key => [key, params.get(key)]))
      )
    ),
    { initialValue: {} as Record<string, string | null> }
  );

  readonly organizationQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: ORGANIZATIONS_KEYS.organization(id),
      queryFn: () => lastValueFrom(this.organizationsService.read(id)),
      enabled: !!id,
      retry: false,
    };
  });
  readonly organization = computed(() => this.organizationQuery.data());
  /** Admins and owners search for employees. */
  readonly isAdmin = computed(() => {
    const role = this.organization()?.myRole;
    return !!role && role !== 'EMPLOYEE';
  });

  private readonly settingsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: DESK_BOOKING_SETTINGS_KEYS.organization(id),
      queryFn: () => lastValueFrom(this.settingsService.read(id)),
      enabled: !!id,
    };
  });

  readonly employeesQuery = injectQuery(() => {
    const id = this.organizationId();
    const params = { $top: MAX_EMPLOYEES };
    return {
      queryKey: EMPLOYEES_KEYS.list(id, params),
      queryFn: () => lastValueFrom(this.employeesService.list(id, params)),
      enabled: this.isAdmin(),
    };
  });
  readonly employees = computed(() => this.employeesQuery.data()?.data ?? []);
  /** The employee of the query parameter admins search for. */
  readonly searchFor = computed(() => {
    const personId = this.params()[DESK_BOOKING_PARAMS.person];
    return (
      (personId &&
        this.employees().find(employee => employee.personId === personId)) ||
      null
    );
  });

  readonly floorPlansQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.floorPlansService.list(id)),
      enabled: !!id,
    };
  });
  /** The desk types the floor plans of the organization have. */
  readonly types = computed(() =>
    typesOf(this.floorPlansQuery.data()?.data ?? [], DESK_TYPES)
  );
  readonly type = computed<DeskType>(() =>
    typeOf(this.params()[DESK_BOOKING_PARAMS.type], this.types())
  );

  readonly definitionsQuery = injectQuery(() => ({
    ...this.deskProperties.definitions(
      DeskPropertiesRepository.path(this.organizationId(), this.type())
    ),
    enabled: !!this.organizationId(),
  }));
  readonly definitions = computed(() => this.definitionsQuery.data() ?? []);

  readonly firstDate = computed(() => today());
  private readonly windowDays = computed(() =>
    this.searchFor()
      ? MAX_WINDOW_DAYS
      : (this.settingsQuery.data()?.windowDays ?? DEFAULT_WINDOW_DAYS)
  );
  readonly lastDate = computed(() => lastBookableDate(this.windowDays()));
  readonly date = computed(() =>
    clampDate(
      this.params()[DESK_BOOKING_PARAMS.date] ?? null,
      this.windowDays()
    )
  );
  readonly slot = computed<DeskBookingSlot>(() => {
    const slot = this.params()[DESK_BOOKING_PARAMS.slot];
    return DESK_BOOKING_SLOTS.includes(slot as DeskBookingSlot)
      ? (slot as DeskBookingSlot)
      : 'FULL_DAY';
  });
  readonly filters = computed(() => fromPropertyFilterParams(this.params()));
  /** Meeting rooms are searched for a time range and a minimum capacity. */
  readonly isRoom = computed(() => this.type() === 'MEETING_ROOM');
  readonly startTime = computed(() => {
    const start = this.params()[FIND_ROOM_PARAMS.start];
    return start && START_TIMES.includes(start) ? start : DEFAULT_START;
  });
  /** The end of the URL if after the start, else an hour after the start. */
  readonly endTime = computed(() => {
    const start = minutesOf(this.startTime());
    const end = this.params()[FIND_ROOM_PARAMS.end];
    return end && TIMES.includes(end) && minutesOf(end) > start
      ? end
      : timeOf(Math.min(start + 60, minutesOf(LAST_END)));
  });
  readonly minCapacity = computed(() => {
    const capacity = Number(this.params()[FIND_ROOM_PARAMS.capacity]);
    return Number.isInteger(capacity) && capacity > 0 ? capacity : null;
  });

  readonly freeDesksQuery = injectQuery(() => {
    const id = this.organizationId();
    const personId = this.searchFor()?.personId;
    const type = this.type();
    const minCapacity = this.minCapacity();
    const request = {
      date: this.date(),
      ...(this.isRoom()
        ? {
            startTime: this.startTime(),
            endTime: this.endTime(),
            ...(minCapacity ? { minCapacity } : {}),
          }
        : { slot: this.slot() }),
      ...(type !== 'DESK' ? { type } : {}),
      filters: this.filters(),
      ...(personId ? { personId } : {}),
    };
    return {
      queryKey: DESK_BOOKINGS_KEYS.freeDesks(id, request),
      queryFn: () =>
        lastValueFrom(this.deskBookingsService.freeDesks(id, request)),
      enabled: !!this.organization(),
      retry: false,
    };
  });
  readonly results = computed(() =>
    groupFreeDesks(this.freeDesksQuery.data() ?? [])
  );
  readonly resultCount = computed(
    () => this.freeDesksQuery.data()?.length ?? 0
  );

  /**
   * Why the search was rejected, e.g. a date outside the booking window or an
   * invalid filter, by the codes of the backend.
   */
  readonly error = computed(() => {
    const error = this.freeDesksQuery.error() as ApiError | null;
    if (!error) return null;
    const translate = (key: string, params?: Record<string, unknown>) =>
      this.transloco.translate(key, params);
    const property = propertyErrorMessages(error, translate);
    return property.length
      ? property.join(' ')
      : bookingErrorMessage(error, translate);
  });

  /** Searches desks of another type; the filters belong to the previous one. */
  selectType(type: DeskType) {
    const removed = Object.fromEntries(
      Object.keys(this.params())
        .filter(name => name.startsWith(PROPERTY_FILTER_PARAM_PREFIX))
        .map(name => [name, null])
    );
    this.navigate({
      ...removed,
      [DESK_BOOKING_PARAMS.type]: type === 'DESK' ? null : type,
    });
  }

  /** The time range of the meeting; an end before the start moves along. */
  selectTimes(startTime: string, endTime: string) {
    this.navigate({
      [FIND_ROOM_PARAMS.start]: startTime,
      [FIND_ROOM_PARAMS.end]: endTime,
    });
  }

  selectMinCapacity(capacity: number | null) {
    this.navigate({
      [FIND_ROOM_PARAMS.capacity]:
        capacity && capacity > 0 ? String(capacity) : null,
    });
  }

  selectDate(date: string) {
    this.navigate({ [DESK_BOOKING_PARAMS.date]: date });
  }

  selectSlot(slot: DeskBookingSlot) {
    this.navigate({ [DESK_BOOKING_PARAMS.slot]: slot });
  }

  /** Searches for the employee, or for the current person with `null`. */
  selectPerson(personId: string | null) {
    this.navigate({ [DESK_BOOKING_PARAMS.person]: personId });
  }

  setFilters(filters: PropertyFilters) {
    const removed = Object.fromEntries(
      Object.keys(this.params())
        .filter(name => name.startsWith(PROPERTY_FILTER_PARAM_PREFIX))
        .map(name => [name, null])
    );
    this.navigate({ ...removed, ...toPropertyFilterParams(filters) });
  }

  private navigate(queryParams: Record<string, string | null>) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
