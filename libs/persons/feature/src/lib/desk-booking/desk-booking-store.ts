import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { emptyPlan, FloorPlan, normalizePlan } from '@vuestra/pro/floor-editor';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { CreateDeskBookingDto, DeskBookingSlot } from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskBookingsApiService,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { lastValueFrom } from 'rxjs';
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
} from './desk-booking-model';

/** Query parameters of the desk booking page. */
export const DESK_BOOKING_PARAMS = {
  organization: 'organization',
  floorPlan: 'floorPlan',
  date: 'date',
  slot: 'slot',
} as const;

const I18N = 'persons.deskBooking';
const DEFAULT_WINDOW_DAYS = 14;

/**
 * Desk booking for the current person: organization, floor plan, date and
 * slot live in the query parameters, so other pages link to a plan on a date.
 * Booking and cancelling refresh the plan and the own bookings.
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

  readonly floorPlansQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(organizationId),
      queryFn: () => lastValueFrom(this.floorPlansService.list(organizationId)),
      enabled: !!organizationId,
    };
  });
  readonly floorPlans = computed(() => this.floorPlansQuery.data()?.data ?? []);
  /** The floor plan of the query parameter, or the first one. */
  readonly floorPlanSummary = computed(() => {
    const id = this.params()?.get(DESK_BOOKING_PARAMS.floorPlan);
    const floorPlans = this.floorPlans();
    return floorPlans.find(plan => plan.id === id) ?? floorPlans[0] ?? null;
  });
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
  readonly lastDate = computed(() =>
    lastBookableDate(this.bookingWindowDays())
  );
  /** The date of the query parameter within the booking window, today by default. */
  readonly date = computed(() =>
    clampDate(
      this.params()?.get(DESK_BOOKING_PARAMS.date) ?? null,
      this.bookingWindowDays()
    )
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
    return {
      queryKey: DESK_BOOKINGS_KEYS.availability(
        organizationId,
        floorPlanId,
        date
      ),
      queryFn: () =>
        lastValueFrom(
          this.deskBookingsService.availability(
            organizationId,
            floorPlanId,
            date
          )
        ),
      enabled: !!organizationId && !!floorPlanId,
    };
  });
  readonly availability = computed(() => this.availabilityQuery.data());

  /** Why the selected slot cannot be booked on the date, if so. */
  readonly block = computed(() =>
    bookingBlock(this.availability(), this.slot())
  );
  /** The slots the policies do not allow to book on the date. */
  readonly blockedSlots = computed(() => blockedSlots(this.availability()));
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
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.booked` });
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
    });
  }

  selectFloorPlan(floorPlanId: string) {
    this.navigate({ [DESK_BOOKING_PARAMS.floorPlan]: floorPlanId });
  }

  selectDate(date: string) {
    this.navigate({ [DESK_BOOKING_PARAMS.date]: date });
  }

  selectSlot(slot: DeskBookingSlot) {
    this.navigate({ [DESK_BOOKING_PARAMS.slot]: slot });
  }

  book(deskId: string, slot: DeskBookingSlot) {
    this.bookMutation.mutate({ deskId, date: this.date(), slot });
  }

  cancel(bookingId: string) {
    this.cancelMutation.mutate(bookingId);
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: FLOOR_PLANS_KEYS.all() });
    this.invalidateBookings();
  }

  private invalidateBookings() {
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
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
