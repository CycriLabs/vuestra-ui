import {
  computed,
  effect,
  inject,
  Injectable,
  Injector,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { emptyPlan, FloorPlan, normalizePlan } from '@vuestra/pro/floor-editor';
import { createPayload } from '@vuestra/backend/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  CreateDeskBookingDto,
  DESK_TYPES,
  DeskAvailabilityBookingDto,
  DeskAvailabilityDto,
  DeskBookingDto,
  DeskBookingSeriesDto,
  DeskBookingSlot,
  DeskType,
  FloorPlanDto,
  toHourMinute,
} from '@vuestra/persons/api';
import {
  COLLEAGUES_KEYS,
  ColleaguesApiService,
  DESK_BOOKING_SETTINGS_KEYS,
  DESK_BOOKINGS_KEYS,
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
  EMPLOYEES_KEYS,
  EmployeesApiService,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { lastValueFrom, Observable } from 'rxjs';
import { floorPlanImageResolver } from '../floor-plans/floor-plan-images';
import {
  blockedSlots,
  bookingBlock,
  bookingErrorMessage,
  clampDate,
  DESK_BOOKING_SLOTS,
  isBookableDay,
  lastBookableDate,
  slotCapacity,
  today,
  personName,
  viewedBy,
} from './desk-booking-model';
import {
  RoomBookingDialog,
  RoomBookingDialogData,
  RoomBookingResult,
} from './room-booking-dialog';
import { proposedRange } from './room-timeline-model';
import {
  DeskBookingSeriesDialog,
  DeskBookingSeriesDialogData,
} from './desk-booking-series-dialog';

/** Query parameters of the desk booking page. */
export const DESK_BOOKING_PARAMS = {
  organization: 'organization',
  floorPlan: 'floorPlan',
  date: 'date',
  slot: 'slot',
  /** The employee admins and owners book for; the current person without. */
  person: 'person',
  /** The marker of the desk to select, e.g. from the free desk search. */
  desk: 'desk',
  /** The desk type to book, desks by default. */
  type: 'type',
} as const;

/** The desk types booked for a slot; meeting rooms are booked for a time range. */
export const SLOT_BOOKING_TYPES: readonly DeskType[] = [
  'DESK',
  'PARKING_SPACE',
];

/** Opening hours of floor plans that report none. */
const DEFAULT_OPENS_AT = '07:00';
const DEFAULT_CLOSES_AT = '20:00';
const DEFAULT_ROOM_MAX_MINUTES = 480;

/** How many desks of the type the floor plan has. */
export function countOf(floorPlan: FloorPlanDto, type: DeskType): number {
  switch (type) {
    case 'PARKING_SPACE':
      return floorPlan.parkingSpaceCount ?? 0;
    case 'MEETING_ROOM':
      return floorPlan.meetingRoomCount ?? 0;
    default:
      return floorPlan.deskCount ?? 0;
  }
}

/** The types the floor plans have desks of, desks without any. */
export function typesOf(
  floorPlans: readonly FloorPlanDto[],
  candidates: readonly DeskType[] = SLOT_BOOKING_TYPES
): DeskType[] {
  const types = candidates.filter(type =>
    floorPlans.some(plan => countOf(plan, type) > 0)
  );
  return types.length ? types : ['DESK'];
}

/** The type of the query parameter if it is one of the types, else the first. */
export function typeOf(param: string | null | undefined, types: DeskType[]) {
  return types.includes(param as DeskType) ? (param as DeskType) : types[0];
}

const I18N = 'persons.deskBooking';
const DEFAULT_WINDOW_DAYS = 14;
/** How far ahead admins book for others; the upper bound of the backend. */
const MAX_WINDOW_DAYS = 365;
/** Employees offered to book for. */
const MAX_EMPLOYEES = 500;

/**
 * Desk booking for the current person, or by admins and owners for an
 * employee: organization, floor plan, date, slot and employee live in the
 * query parameters, so other pages link to a plan on a date. Booking and
 * cancelling refresh the plan and the bookings.
 */
@Injectable()
export class DeskBookingStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsRepository = inject(OrganizationsRepository);
  private readonly transloco = inject(TranslocoService);
  private readonly floorPlansService = inject(FloorPlansApiService);
  private readonly deskBookingsService = inject(DeskBookingsApiService);
  private readonly employeesService = inject(EmployeesApiService);
  private readonly settingsService = inject(DeskBookingSettingsApiService);
  private readonly colleaguesService = inject(ColleaguesApiService);
  private readonly dialogService = inject(Dialog);
  private readonly injector = inject(Injector);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: null,
  });

  readonly organizationsQuery = injectQuery(() => ({
    ...this.organizationsRepository.organizations('ACTIVE'),
  }));
  readonly organizations = computed(() => this.organizationsQuery.data() ?? []);
  /** The organization of the query parameter, or the first one. */
  readonly organization = computed(() => {
    const id = this.params()?.get(DESK_BOOKING_PARAMS.organization);
    const organizations = this.organizations();
    return (
      organizations.find(organization => organization.id === id) ??
      organizations[0] ??
      null
    );
  });
  private readonly organizationId = computed(
    () => this.organization()?.id ?? ''
  );
  /** Admins and owners book for employees and cancel every booking. */
  readonly isAdmin = computed(() => {
    const role = this.organization()?.myRole;
    return !!role && role !== 'EMPLOYEE';
  });

  readonly employeesQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const params = { $top: MAX_EMPLOYEES };
    return {
      queryKey: EMPLOYEES_KEYS.list(organizationId, params),
      queryFn: () =>
        lastValueFrom(this.employeesService.list(organizationId, params)),
      // attendees of meeting rooms are employees as well
      enabled:
        !!organizationId && (this.isAdmin() || this.type() === 'MEETING_ROOM'),
    };
  });
  readonly employees = computed(() => this.employeesQuery.data()?.data ?? []);

  readonly settingsQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    return {
      queryKey: DESK_BOOKING_SETTINGS_KEYS.organization(organizationId),
      queryFn: () => lastValueFrom(this.settingsService.read(organizationId)),
      enabled: !!organizationId,
    };
  });
  /** Whether the organization allows booking desks as series. */
  readonly recurringEnabled = computed(
    () => this.settingsQuery.data()?.recurringBookingsEnabled ?? false
  );
  /** The employee of the query parameter admins book for; else the current person. */
  readonly bookingFor = computed(() => {
    const personId = this.params()?.get(DESK_BOOKING_PARAMS.person);
    return (
      (personId &&
        this.employees().find(employee => employee.personId === personId)) ||
      null
    );
  });

  readonly floorPlansQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(organizationId),
      queryFn: () => lastValueFrom(this.floorPlansService.list(organizationId)),
      enabled: !!organizationId,
    };
  });
  private readonly allFloorPlans = computed(
    () => this.floorPlansQuery.data()?.data ?? []
  );
  /** The desk types the floor plans of the organization have; desks without any. */
  readonly types = computed(() => typesOf(this.allFloorPlans(), DESK_TYPES));
  /** Meeting rooms are shown on a timeline instead of the plan. */
  readonly isRoom = computed(() => this.type() === 'MEETING_ROOM');
  /** The desk type of the query parameter, if the floor plans have it. */
  readonly type = computed(() =>
    typeOf(this.params()?.get(DESK_BOOKING_PARAMS.type), this.types())
  );
  /** The floor plans with desks of the type; all if none has any. */
  readonly floorPlans = computed(() => {
    const type = this.type();
    const floorPlans = this.allFloorPlans();
    const ofType = floorPlans.filter(plan => countOf(plan, type) > 0);
    return ofType.length ? ofType : floorPlans;
  });
  /** The floor plan of the query parameter, or the first one. */
  readonly floorPlanSummary = computed(() => {
    const id = this.params()?.get(DESK_BOOKING_PARAMS.floorPlan);
    const floorPlans = this.floorPlans();
    return floorPlans.find(plan => plan.id === id) ?? floorPlans[0] ?? null;
  });
  /** Whether the organization has parking spaces to offer with a desk. */
  readonly hasParking = computed(() =>
    this.allFloorPlans().some(plan => countOf(plan, 'PARKING_SPACE') > 0)
  );
  private readonly floorPlanId = computed(
    () => this.floorPlanSummary()?.id ?? ''
  );
  /** Resolves the stored background images of the floor plan. */
  readonly resolveImage = floorPlanImageResolver(
    this.floorPlansService,
    this.organizationId,
    this.floorPlanId
  );

  readonly floorPlanQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const floorPlanId = this.floorPlanId();
    return {
      queryKey: FLOOR_PLANS_KEYS.floorPlan(organizationId, floorPlanId),
      queryFn: () =>
        lastValueFrom(this.floorPlansService.read(organizationId, floorPlanId)),
      enabled: !!organizationId && !!floorPlanId,
    };
  });
  readonly layout = computed<FloorPlan>(() => {
    const layout = this.floorPlanQuery.data()?.layout;
    return layout ? normalizePlan(layout as Partial<FloorPlan>) : emptyPlan();
  });

  /**
   * Days ahead of today that can be booked, as reported with the availability.
   * A signal of its own, as the date depends on it and the availability on the date.
   */
  readonly bookingWindowDays = signal(DEFAULT_WINDOW_DAYS);
  readonly firstDate = computed(() => today());
  /** Bookings for others are not limited by the booking window. */
  private readonly windowDays = computed(() =>
    this.bookingFor() ? MAX_WINDOW_DAYS : this.bookingWindowDays()
  );
  readonly lastDate = computed(() => lastBookableDate(this.windowDays()));
  /** The date of the query parameter within the booking window, today by default. */
  readonly date = computed(() =>
    clampDate(
      this.params()?.get(DESK_BOOKING_PARAMS.date) ?? null,
      this.windowDays()
    )
  );
  /** The marker of the desk of the query parameter to select. */
  readonly deskParam = computed(
    () => this.params()?.get(DESK_BOOKING_PARAMS.desk) ?? null
  );
  readonly slot = computed<DeskBookingSlot>(() => {
    const slot = this.params()?.get(DESK_BOOKING_PARAMS.slot);
    return DESK_BOOKING_SLOTS.includes(slot as DeskBookingSlot)
      ? (slot as DeskBookingSlot)
      : 'FULL_DAY';
  });

  readonly availabilityQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const floorPlanId = this.floorPlanId();
    const date = this.date();
    // restrictions apply to the person booked for
    const personId = this.bookingFor()?.personId;
    const type = this.type();
    return {
      queryKey: DESK_BOOKINGS_KEYS.availability(
        organizationId,
        floorPlanId,
        date,
        personId,
        type
      ),
      queryFn: () =>
        lastValueFrom(
          this.deskBookingsService.availability(
            organizationId,
            floorPlanId,
            date,
            personId,
            type
          )
        ),
      enabled: !!organizationId && !!floorPlanId,
    };
  });
  readonly availability = computed(() => this.availabilityQuery.data());
  /**
   * The availability as seen by the person booked for: the bookings of the
   * selected employee count as "mine".
   */
  readonly viewedAvailability = computed(() =>
    viewedBy(this.availability(), this.bookingFor()?.personId)
  );

  readonly favouritesQuery = injectQuery(() => ({
    queryKey: COLLEAGUES_KEYS.favourites(),
    queryFn: () => lastValueFrom(this.colleaguesService.list()),
  }));
  /** Person ids of the favourite colleagues of the current person. */
  readonly favourites = computed<ReadonlySet<string>>(
    () =>
      new Set(
        (this.favouritesQuery.data() ?? []).map(colleague => colleague.personId)
      )
  );

  /**
   * Free desks near favourite colleagues on the date, for the own bookings
   * only: an admin booking for an employee has other colleagues.
   */
  readonly suggestionsQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const date = this.date();
    const slot = this.slot();
    return {
      queryKey: COLLEAGUES_KEYS.suggestions(organizationId, date, slot),
      queryFn: () =>
        lastValueFrom(
          this.colleaguesService.suggestions(organizationId, date, slot)
        ),
      enabled:
        !!organizationId &&
        !this.bookingFor() &&
        this.favourites().size > 0 &&
        this.type() === 'DESK',
    };
  });
  /** Suggestions are desks; parking spaces are not near colleagues. */
  readonly suggestions = computed(() =>
    !this.bookingFor() && this.favourites().size && this.type() === 'DESK'
      ? (this.suggestionsQuery.data() ?? [])
      : []
  );

  /**
   * After the own booking of a desk: the date and slot to offer a parking
   * space for, until it is booked or dismissed.
   */
  readonly parkingOffer = signal<{
    date: string;
    slot: DeskBookingSlot;
  } | null>(null);
  readonly parkingOfferQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const offer = this.parkingOffer();
    const request = {
      date: offer?.date ?? '',
      slot: offer?.slot,
      type: 'PARKING_SPACE' as const,
    };
    return {
      queryKey: DESK_BOOKINGS_KEYS.freeDesks(organizationId, request),
      queryFn: () =>
        lastValueFrom(
          this.deskBookingsService.freeDesks(organizationId, request)
        ),
      enabled: !!organizationId && !!offer,
    };
  });
  /** The first free parking space for the offer, if any. */
  readonly offeredParkingSpace = computed(() =>
    this.parkingOffer() ? (this.parkingOfferQuery.data()?.[0] ?? null) : null
  );

  /** Bookings for others are not limited by the own upcoming bookings. */
  private readonly policyOptions = computed(() => ({
    ignoreLimit: !!this.bookingFor(),
  }));
  /** Why the selected slot cannot be booked on the date, if so. */
  readonly block = computed(() =>
    bookingBlock(this.availability(), this.slot(), this.policyOptions())
  );
  /** Rooms are blocked by the weekdays and closures, not by slot limits. */
  readonly roomBlock = computed(() => {
    const block = this.block();
    return block?.reason === 'weekday' || block?.reason === 'closed'
      ? block
      : null;
  });
  /** The slots the policies do not allow to book on the date. */
  readonly blockedSlots = computed(() =>
    blockedSlots(this.availability(), this.policyOptions())
  );
  /** Free capacity of the selected slot, if the floor plan has a cap. */
  readonly capacity = computed(() =>
    (this.floorPlanSummary()?.capacityPercent ?? 100) < 100
      ? slotCapacity(this.availability(), this.slot())
      : null
  );
  readonly cancellationCutoffDays = computed(
    () => this.availability()?.cancellationCutoffDays ?? 0
  );
  /** Days of the date picker: bookable weekdays outside of closures. */
  readonly bookableDay = (date: Date) => {
    const floorPlan = this.floorPlanSummary();
    return isBookableDay(
      date,
      floorPlan?.bookableWeekdays,
      floorPlan?.closures
    );
  };

  constructor() {
    effect(() => {
      const windowDays = this.availability()?.bookingWindowDays;
      if (windowDays !== undefined) {
        untracked(() => this.bookingWindowDays.set(windowDays));
      }
    });
  }

  readonly bookMutation = injectMutation(() => ({
    mutationFn: (booking: CreateDeskBookingDto) =>
      lastValueFrom(
        this.deskBookingsService.book(
          this.organizationId(),
          createPayload(booking)
        )
      ),
    onSuccess: (booking: DeskBookingDto) => {
      const parking = booking.deskType === 'PARKING_SPACE';
      this.toastService.success({
        message: parking
          ? `${I18N}.types.PARKING_SPACE.notifications.booked`
          : `${I18N}.notifications.booked`,
      });
      // a booked desk comes with the offer of a parking space, once
      this.parkingOffer.set(
        !parking &&
          booking.deskType !== 'MEETING_ROOM' &&
          !this.bookingFor() &&
          this.hasParking()
          ? { date: booking.date, slot: booking.slot }
          : null
      );
      this.invalidateBookings();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.book`,
        message: bookingErrorMessage(error, key =>
          this.transloco.translate(key)
        ),
      }),
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (bookingId: string) =>
      lastValueFrom(this.deskBookingsService.cancel(bookingId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({
        message: `${I18N}.notifications.cancelled`,
      });
      this.invalidateBookings();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.cancel`,
        message: error.message,
      }),
  }));

  readonly saving = computed(
    () => this.bookMutation.isPending() || this.cancelMutation.isPending()
  );

  selectOrganization(organizationId: string) {
    // another organization has other floor plans
    this.navigate({
      [DESK_BOOKING_PARAMS.organization]: organizationId,
      [DESK_BOOKING_PARAMS.floorPlan]: null,
      [DESK_BOOKING_PARAMS.person]: null,
      [DESK_BOOKING_PARAMS.desk]: null,
    });
  }

  /** Books another desk type; keeps the floor plan if it has desks of the type. */
  selectType(type: DeskType) {
    const floorPlan = this.floorPlanSummary();
    this.parkingOffer.set(null);
    this.navigate({
      [DESK_BOOKING_PARAMS.type]: type === 'DESK' ? null : type,
      [DESK_BOOKING_PARAMS.floorPlan]:
        floorPlan && countOf(floorPlan, type) > 0 ? floorPlan.id : null,
      [DESK_BOOKING_PARAMS.desk]: null,
    });
  }

  /** Books the offered parking space for the date and slot of the desk. */
  bookOfferedParkingSpace() {
    const offer = this.parkingOffer();
    const space = this.offeredParkingSpace();
    if (!offer || !space) return;
    this.bookMutation.mutate({
      deskId: space.deskId,
      date: offer.date,
      slot: offer.slot,
    });
  }

  /** Shows the parking spaces on the date and slot of the offer. */
  chooseParkingSpace() {
    const offer = this.parkingOffer();
    this.parkingOffer.set(null);
    this.navigate({
      [DESK_BOOKING_PARAMS.type]: 'PARKING_SPACE',
      [DESK_BOOKING_PARAMS.floorPlan]: null,
      [DESK_BOOKING_PARAMS.desk]: null,
      ...(offer
        ? {
            [DESK_BOOKING_PARAMS.date]: offer.date,
            [DESK_BOOKING_PARAMS.slot]: offer.slot,
          }
        : {}),
    });
  }

  selectFloorPlan(floorPlanId: string) {
    this.navigate({
      [DESK_BOOKING_PARAMS.floorPlan]: floorPlanId,
      [DESK_BOOKING_PARAMS.desk]: null,
    });
  }

  /** Shows the floor plan with the desk of the marker selected. */
  selectDesk(floorPlanId: string, markerId: string) {
    this.navigate({
      [DESK_BOOKING_PARAMS.floorPlan]: floorPlanId,
      [DESK_BOOKING_PARAMS.desk]: markerId,
    });
  }

  selectDate(date: string) {
    this.navigate({ [DESK_BOOKING_PARAMS.date]: date });
  }

  selectSlot(slot: DeskBookingSlot) {
    this.navigate({ [DESK_BOOKING_PARAMS.slot]: slot });
  }

  /** Books for the employee, or for the current person with `null`. */
  selectPerson(personId: string | null) {
    this.navigate({ [DESK_BOOKING_PARAMS.person]: personId });
  }

  book(deskId: string, slot: DeskBookingSlot) {
    const personId = this.bookingFor()?.personId;
    this.bookMutation.mutate({
      deskId,
      date: this.date(),
      slot,
      ...(personId ? { personId } : {}),
    });
  }

  cancel(bookingId: string) {
    this.cancelMutation.mutate(bookingId);
  }

  /**
   * Books the desk as a series from the shown date on, for the employee an
   * admin books for or the current person.
   */
  openSeriesDialog(
    desk: DeskAvailabilityDto,
    slot: DeskBookingSlot
  ): Observable<DeskBookingSeriesDto | undefined> {
    const employee = this.bookingFor();
    return this.dialogService.open<
      DeskBookingSeriesDto | undefined,
      DeskBookingSeriesDialogData
    >(DeskBookingSeriesDialog, {
      injector: this.injector,
      data: {
        organizationId: this.organizationId(),
        deskId: desk.deskId,
        deskNumber: desk.number,
        floorPlanName: this.floorPlanSummary()?.name ?? '',
        startDate: this.date(),
        slot,
        horizonDays: this.settingsQuery.data()?.seriesHorizonDays ?? 90,
        personId: employee?.personId ?? null,
        personName: employee ? personName(employee) : null,
      },
    }).closed;
  }

  /** Opening hours (`HH:mm`) and longest meeting of the shown floor plan. */
  readonly roomHours = computed(() => {
    const availability = this.availability();
    const floorPlan = this.floorPlanSummary();
    return {
      opensAt: toHourMinute(
        availability?.opensAt ?? floorPlan?.opensAt ?? DEFAULT_OPENS_AT
      ),
      closesAt: toHourMinute(
        availability?.closesAt ?? floorPlan?.closesAt ?? DEFAULT_CLOSES_AT
      ),
      maxMinutes:
        availability?.roomMaxDurationMinutes ?? DEFAULT_ROOM_MAX_MINUTES,
    };
  });

  /** Books the room from the picked time, for the person booked for. */
  openRoomDialog(
    room: DeskAvailabilityDto,
    startTime: string
  ): Observable<RoomBookingResult | undefined> {
    const { closesAt, maxMinutes } = this.roomHours();
    return this.openRoom(
      room,
      proposedRange(room, startTime, closesAt, maxMinutes)
    );
  }

  /** Changes or cancels a booking of the room. */
  openRoomBooking(
    room: DeskAvailabilityDto,
    booking: DeskAvailabilityBookingDto
  ): Observable<RoomBookingResult | undefined> {
    const range = {
      startTime: toHourMinute(booking.startTime),
      endTime: toHourMinute(booking.endTime),
    };
    return this.openRoom(room, range, {
      id: booking.id,
      title: booking.title ?? '',
      ...range,
      attendeeIds: (booking.attendees ?? []).map(attendee => attendee.id),
    });
  }

  private openRoom(
    room: DeskAvailabilityDto,
    range: RoomBookingDialogData['range'],
    booking?: RoomBookingDialogData['booking']
  ): Observable<RoomBookingResult | undefined> {
    const employee = booking ? null : this.bookingFor();
    const { opensAt, closesAt, maxMinutes } = this.roomHours();
    return this.dialogService.open<
      RoomBookingResult | undefined,
      RoomBookingDialogData
    >(RoomBookingDialog, {
      injector: this.injector,
      data: {
        organizationId: this.organizationId(),
        room,
        floorPlanName: this.floorPlanSummary()?.name ?? '',
        date: this.date(),
        opensAt,
        closesAt,
        maxMinutes,
        range,
        employees: this.employees()
          .filter(candidate => candidate.personId !== employee?.personId)
          .map(candidate => ({
            personId: candidate.personId,
            name: personName(candidate),
          })),
        booking: booking ?? null,
        personId: employee?.personId ?? null,
        personName: employee ? personName(employee) : null,
        dateFilter: this.bookableDay,
      },
    }).closed;
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: FLOOR_PLANS_KEYS.all() });
    this.invalidateBookings();
  }

  private invalidateBookings() {
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
    // suggestions and next bookings of colleagues
    this.queryClient.invalidateQueries({ queryKey: COLLEAGUES_KEYS.all() });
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
