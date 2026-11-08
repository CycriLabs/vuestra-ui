import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@vuestra/core/http';
import {
  DESK_TYPES,
  DeskAnalyticsRequestDto,
  DeskType,
} from '@vuestra/persons/api';
import {
  DESK_ANALYTICS_KEYS,
  DESK_BOOKING_SETTINGS_KEYS,
  DeskAnalyticsApiService,
  DeskBookingSettingsApiService,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { injectParams, linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom, map } from 'rxjs';
import { saveFile } from '../desk-booking-changes/save-file';
import { countOf, typesOf } from '../desk-booking/desk-types';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import {
  defaultRange,
  MAX_OCCUPANCY_DAYS,
  MAX_PRESENCE_DAYS,
  rangeDays,
} from './desk-analytics-model';

export const PATH_PARAM_ANALYTICS_TAB = 'tab';

/** Path segments of the tabs. */
export const ANALYTICS_TAB_PATHS = {
  OCCUPANCY: 'occupancy',
  PRESENCE: 'presence',
} as const;

export type AnalyticsTab = 'OCCUPANCY' | 'PRESENCE';

/** Query parameters of the filter bar. */
export const DESK_ANALYTICS_PARAMS = {
  from: 'from',
  to: 'to',
  floorPlan: 'floorPlan',
  type: 'type',
} as const;

const I18N = 'persons.deskAnalytics';

/**
 * Occupancy and presence report of an organization for its admins and
 * owners: the tab by the path, the date range (the last four weeks by
 * default), the floor plan and the desk type by the query parameters. Both export as CSV;
 * the presence report only if the organization did not turn it off.
 */
@Injectable()
export class DeskAnalyticsStore {
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsRepository = inject(OrganizationsRepository);
  private readonly analyticsService = inject(DeskAnalyticsApiService);
  private readonly settingsService = inject(DeskBookingSettingsApiService);
  private readonly floorPlansService = inject(FloorPlansApiService);

  readonly organizationId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map(params => params.get(PATH_PARAM_ORGANIZATION_ID) ?? '')
    ),
    { initialValue: '' }
  );

  private readonly tabParam = injectParams(PATH_PARAM_ANALYTICS_TAB);
  /** The presence report for its path segment, the occupancy otherwise. */
  readonly tab = computed<AnalyticsTab>(() =>
    this.tabParam() === ANALYTICS_TAB_PATHS.PRESENCE ? 'PRESENCE' : 'OCCUPANCY'
  );

  /** ISO dates, inclusive. */
  readonly fromParam = linkedQueryParam<string>(DESK_ANALYTICS_PARAMS.from);
  readonly toParam = linkedQueryParam<string>(DESK_ANALYTICS_PARAMS.to);
  readonly floorPlan = linkedQueryParam<string>(
    DESK_ANALYTICS_PARAMS.floorPlan
  );
  private readonly typeParam = linkedQueryParam<DeskType | null>(
    DESK_ANALYTICS_PARAMS.type,
    {
      parse: value =>
        DESK_TYPES.includes(value as DeskType) ? (value as DeskType) : null,
    }
  );

  /** The range of the parameters; the last four weeks without them. */
  readonly from = computed(() => this.fromParam() || defaultRange().from);
  readonly to = computed(() => this.toParam() || defaultRange().to);
  /** Longest range of the tab. */
  readonly maxDays = computed(() =>
    this.tab() === 'PRESENCE' ? MAX_PRESENCE_DAYS : MAX_OCCUPANCY_DAYS
  );
  /** Ranges the backend rejects are not requested. */
  readonly rangeValid = computed(() => {
    const days = rangeDays(this.from(), this.to());
    return days > 0 && days <= this.maxDays();
  });

  readonly request = computed<DeskAnalyticsRequestDto>(() => ({
    from: this.from(),
    to: this.to(),
    floorPlan: this.floorPlan() || null,
    ...(this.type() !== 'DESK' ? { type: this.type() } : {}),
  }));

  readonly organizationsQuery = injectQuery(() => ({
    ...this.organizationsRepository.organizations(),
  }));
  readonly organization = computed(() =>
    this.organizationsQuery
      .data()
      ?.find(organization => organization.id === this.organizationId())
  );
  /** Analytics are for admins and owners. */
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
  private readonly allFloorPlans = computed(
    () => this.floorPlansQuery.data()?.data ?? []
  );
  /** The desk types the floor plans have; desks without any. */
  readonly types = computed(() => typesOf(this.allFloorPlans(), DESK_TYPES));
  /** Desks unless the parameter names a type the floor plans have. */
  readonly type = computed<DeskType>(() => {
    const type = this.typeParam();
    // the parameter is trusted until the floor plans are known
    if (this.floorPlansQuery.isPending()) return type ?? 'DESK';
    return type && this.types().includes(type) ? type : 'DESK';
  });
  /** Meeting rooms are measured in hours. */
  readonly isRoom = computed(() => this.type() === 'MEETING_ROOM');
  /** The floor plans with desks of the type. */
  readonly floorPlans = computed(() =>
    this.allFloorPlans().filter(plan => countOf(plan, this.type()) > 0)
  );

  readonly settingsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: DESK_BOOKING_SETTINGS_KEYS.organization(id),
      queryFn: () => lastValueFrom(this.settingsService.read(id)),
      enabled: this.isAdmin(),
    };
  });
  /** Unknown until the settings are loaded. */
  readonly presenceReportEnabled = computed(
    () => this.settingsQuery.data()?.presenceReportEnabled
  );

  readonly occupancyQuery = injectQuery(() => {
    const id = this.organizationId();
    const request = this.request();
    return {
      queryKey: DESK_ANALYTICS_KEYS.occupancy(id, request),
      queryFn: () =>
        lastValueFrom(this.analyticsService.occupancy(id, request)),
      enabled:
        this.isAdmin() && this.tab() === 'OCCUPANCY' && this.rangeValid(),
      placeholderData: keepPreviousData,
    };
  });

  readonly presenceQuery = injectQuery(() => {
    const id = this.organizationId();
    const request = this.request();
    return {
      queryKey: DESK_ANALYTICS_KEYS.presence(id, request),
      queryFn: () => lastValueFrom(this.analyticsService.presence(id, request)),
      enabled:
        this.isAdmin() &&
        this.tab() === 'PRESENCE' &&
        this.presenceReportEnabled() === true &&
        this.rangeValid(),
      placeholderData: keepPreviousData,
    };
  });

  /** Whether the shown tab has something to export. */
  readonly canExport = computed(() =>
    this.tab() === 'PRESENCE'
      ? this.presenceReportEnabled() === true &&
        this.rangeValid() &&
        !!this.presenceQuery.data()?.persons.length
      : this.rangeValid() && !!this.occupancyQuery.data()?.days.length
  );

  readonly exportMutation = injectMutation(() => ({
    mutationFn: ({
      tab,
      request,
    }: {
      tab: AnalyticsTab;
      request: DeskAnalyticsRequestDto;
    }) =>
      lastValueFrom(
        tab === 'PRESENCE'
          ? this.analyticsService.exportPresence(this.organizationId(), request)
          : this.analyticsService.exportOccupancy(
              this.organizationId(),
              request
            )
      ),
    onSuccess: (csv: Blob, { tab, request }) =>
      saveFile(
        csv,
        `${tab === 'PRESENCE' ? 'desk-presence' : 'desk-occupancy'}-${request.from}-${request.to}.csv`
      ),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.export`,
        message: error.message,
      }),
  }));

  setFrom(from: string | null) {
    this.fromParam.set(from || null);
  }

  setTo(to: string | null) {
    this.toParam.set(to || null);
  }

  /** Another type keeps the floor plan only if it has desks of the type. */
  setType(type: DeskType) {
    this.typeParam.set(type === 'DESK' ? null : type);
    const floorPlan = this.allFloorPlans().find(
      plan => plan.id === this.floorPlan()
    );
    if (floorPlan && countOf(floorPlan, type) === 0) {
      this.floorPlan.set(null);
    }
  }

  setFloorPlan(floorPlan: string | null) {
    this.floorPlan.set(floorPlan || null);
  }

  export() {
    this.exportMutation.mutate({ tab: this.tab(), request: this.request() });
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: DESK_ANALYTICS_KEYS.all(),
    });
  }
}
