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
import {
  emptyPlan,
  FloorPlan,
  normalizePlan,
} from '@eam-js/components/floor-editor';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import {
  CreateDeskBookingDto,
  DeskBookingSlot,
  FloorPlanDto,
} from '@eam-js/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  FLOOR_PLANS_KEYS,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@eam-js/persons/data-access';
import { lastValueFrom } from 'rxjs';
import {
  mockFloorPlanList,
  mockFloorPlans,
} from '../floor-plans/mock-floor-plans';
import {
  clampDate,
  DESK_BOOKING_SLOTS,
  lastBookableDate,
  today,
} from './desk-booking-model';
import { MockDeskBookings } from './mock-desk-bookings';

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
 * Floor plans and bookings are mock data until attached to the API (#495).
 */
@Injectable()
export class DeskBookingStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly mockBookings = inject(MockDeskBookings);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: null,
  });

  readonly organizationsQuery = injectQuery(() => ({
    queryKey: ORGANIZATIONS_KEYS.list('ACTIVE'),
    queryFn: () => lastValueFrom(this.organizationsService.list('ACTIVE')),
  }));
  readonly organizations = computed(
    () => this.organizationsQuery.data()?.data ?? []
  );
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
      queryFn: async () => {
        const data = mockFloorPlanList(organizationId);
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

  readonly floorPlanQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const floorPlanId = this.floorPlanId();
    return {
      queryKey: FLOOR_PLANS_KEYS.floorPlan(organizationId, floorPlanId),
      queryFn: async (): Promise<FloorPlanDto> => {
        const floorPlan = mockFloorPlans(organizationId).find(
          candidate => candidate.id === floorPlanId
        );
        if (!floorPlan) throw new ApiError('Floor plan not found', 404);
        return floorPlan;
      },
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
      queryFn: async () =>
        this.mockBookings.availability(organizationId, floorPlanId, date),
      enabled: !!organizationId && !!floorPlanId,
    };
  });
  readonly availability = computed(() => this.availabilityQuery.data());

  constructor() {
    effect(() => {
      const windowDays = this.availability()?.bookingWindowDays;
      if (windowDays !== undefined) {
        untracked(() => this.bookingWindowDays.set(windowDays));
      }
    });
  }

  readonly bookMutation = injectMutation(() => ({
    mutationFn: async (booking: CreateDeskBookingDto) =>
      this.mockBookings.book(this.organizationId(), booking),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.notifications.booked` });
      this.invalidateBookings();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.book`,
        message: error.message,
      }),
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: async (bookingId: string) =>
      this.mockBookings.cancel(bookingId),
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
