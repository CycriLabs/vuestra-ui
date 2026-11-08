import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  emptyPlan,
  FloorPlan,
  normalizePlan,
  plansEqual,
} from '@vuestra/pro/floor-editor';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import { createPayload } from '@vuestra/backend/api';
import {
  ApiError,
  ApiErrorDetail,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { FloorPlanDto, readDeskMarker } from '@vuestra/persons/api';
import {
  DeskPropertiesRepository,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
  TEAMS_KEYS,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { lastValueFrom, Observable, of } from 'rxjs';
import { floorPlanImageResolver } from '../floor-plans/floor-plan-images';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';
import { DefinitionsByType } from './desk-form-model';

export const PATH_PARAM_FLOOR_PLAN_ID = 'floorPlanId';

const I18N = 'persons.floorPlanEditor';

/** A bookable desk of the edited layout. */
export interface EditedDesk {
  markerId: string;
  floorId: string;
  number: string;
  active: boolean;
}

/**
 * The layout of a floor plan being edited. Tracks unsaved changes against the
 * last saved layout; saving is based on its version, so changes by someone
 * else in the meantime are reported as conflict instead of being overwritten.
 */
@Injectable()
export class FloorPlanEditorStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly organizationsService = inject(OrganizationsApiService);
  private readonly floorPlansService = inject(FloorPlansApiService);
  private readonly deskProperties = inject(DeskPropertiesRepository);
  private readonly teamsService = inject(TeamsApiService);

  private readonly params = toSignal(inject(ActivatedRoute).paramMap, {
    initialValue: null,
  });
  readonly organizationId = computed(
    () => this.params()?.get(PATH_PARAM_ORGANIZATION_ID) ?? ''
  );
  readonly floorPlanId = computed(
    () => this.params()?.get(PATH_PARAM_FLOOR_PLAN_ID) ?? ''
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

  readonly floorPlanQuery = injectQuery(() => {
    const organizationId = this.organizationId();
    const floorPlanId = this.floorPlanId();
    return {
      queryKey: FLOOR_PLANS_KEYS.floorPlan(organizationId, floorPlanId),
      queryFn: () =>
        lastValueFrom(this.floorPlansService.read(organizationId, floorPlanId)),
      enabled: !!organizationId && !!floorPlanId,
      retry: false,
    };
  });

  readonly propertiesQuery = injectQuery(() => ({
    ...this.deskProperties.definitions(
      DeskPropertiesRepository.path(this.organizationId(), 'DESK')
    ),
    enabled: !!this.organizationId(),
  }));

  readonly parkingPropertiesQuery = injectQuery(() => ({
    ...this.deskProperties.definitions(
      DeskPropertiesRepository.path(this.organizationId(), 'PARKING_SPACE')
    ),
    enabled: !!this.organizationId(),
  }));

  readonly roomPropertiesQuery = injectQuery(() => ({
    ...this.deskProperties.definitions(
      DeskPropertiesRepository.path(this.organizationId(), 'MEETING_ROOM')
    ),
    enabled: !!this.organizationId(),
  }));

  readonly teamsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: TEAMS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.teamsService.list(id)),
      enabled: !!id,
    };
  });

  /** The properties of the organization per desk type, values are set per desk. */
  readonly definitions = computed<DefinitionsByType>(() => ({
    DESK: this.propertiesQuery.data() ?? [],
    PARKING_SPACE: this.parkingPropertiesQuery.data() ?? [],
    MEETING_ROOM: this.roomPropertiesQuery.data() ?? [],
  }));
  /** The teams of the organization, desks can be restricted to. */
  readonly teams = computed(() => this.teamsQuery.data()?.data ?? []);

  readonly organization = computed(() => this.organizationQuery.data());
  readonly floorPlan = computed(() => this.floorPlanQuery.data());
  readonly notFound = computed(() =>
    [this.organizationQuery.error(), this.floorPlanQuery.error()].some(
      error => (error as ApiError | null)?.status === 404
    )
  );
  /** Only admins and owners of active organizations edit floor plans. */
  readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      !!organization &&
      organization.status === 'ACTIVE' &&
      organization.myRole !== 'EMPLOYEE'
    );
  });

  /** The layout as last loaded or saved. */
  private readonly saved = signal<FloorPlan | null>(null);
  /** The edited layout, two-way bound to the editor. */
  readonly plan = signal<FloorPlan>(emptyPlan());
  /** The floor plan was changed by someone else since it was loaded. */
  readonly conflict = signal(false);
  /** Violations reported by the backend for the last save, e.g. duplicate desk numbers. */
  readonly layoutErrors = signal<ApiErrorDetail[]>([]);

  readonly dirty = computed(() => {
    const saved = this.saved();
    return !!saved && !plansEqual(this.plan(), saved);
  });

  readonly desks = computed<EditedDesk[]>(() =>
    this.plan().floors.flatMap(floor =>
      floor.markers.flatMap(marker => {
        const desk = readDeskMarker(marker);
        return desk
          ? [
              {
                markerId: marker.id,
                floorId: floor.id,
                number: desk.number.trim(),
                active: desk.active !== false,
              },
            ]
          : [];
      })
    )
  );
  readonly inactiveDesks = computed(
    () => this.desks().filter(desk => !desk.active).length
  );
  /** Desks without number or with a number used twice; the layout cannot be saved then. */
  readonly invalidDesks = computed(() => {
    const counts = new Map<string, number>();
    this.desks().forEach(desk =>
      counts.set(desk.number, (counts.get(desk.number) ?? 0) + 1)
    );
    return this.desks().filter(
      desk => !desk.number || (counts.get(desk.number) ?? 0) > 1
    ).length;
  });

  private loadedId: string | null = null;

  readonly saveMutation = injectMutation(() => ({
    mutationFn: (variables: { layout: FloorPlan; version: number }) =>
      lastValueFrom(
        this.floorPlansService.saveLayout(
          this.organizationId(),
          this.floorPlanId(),
          createPayload(variables)
        )
      ),
    onSuccess: (floorPlan: FloorPlanDto) => {
      this.loadedId = floorPlan.id;
      this.reset(normalizePlan(floorPlan.layout as Partial<FloorPlan>));
      this.queryClient.setQueryData(
        FLOOR_PLANS_KEYS.floorPlan(this.organizationId(), floorPlan.id),
        floorPlan
      );
      // the list shows the floors and number of desks
      this.queryClient.invalidateQueries({
        queryKey: FLOOR_PLANS_KEYS.list(this.organizationId()),
      });
      this.toastService.success({
        message: `${I18N}.notifications.saved`,
        params: { floorPlan: floorPlan.name },
      });
    },
    onError: (error: ApiError) => {
      if (error.status === 409) {
        this.conflict.set(true);
      } else if (error.status === 400 && error.details.length) {
        this.layoutErrors.set(error.details);
      } else {
        this.toastService.error({
          title: `${I18N}.errors.save`,
          message: error.message,
        });
      }
    },
  }));
  readonly saving = computed(() => this.saveMutation.isPending());

  constructor() {
    // a refetch keeps unsaved changes; another floor plan replaces them
    effect(() => {
      const floorPlan = this.floorPlan();
      untracked(() => {
        if (!floorPlan) return;
        if (this.dirty() && floorPlan.id === this.loadedId) return;
        this.loadedId = floorPlan.id;
        this.reset(normalizePlan(floorPlan.layout as Partial<FloorPlan>));
      });
    });
  }

  /**
   * The desk number of the marker at a path of the layout, e.g.
   * `layout.floors[0].markers[3].data.desk.properties.monitor`.
   */
  deskNumberAt(source: unknown): string | null {
    const match = /floors\[(\d+)\]\.markers\[(\d+)\]/.exec(String(source));
    if (!match) return null;
    const marker =
      this.plan().floors[Number(match[1])]?.markers[Number(match[2])];
    return marker ? (readDeskMarker(marker)?.number ?? null) : null;
  }

  /** The desk number of a marker as last saved, e.g. of a desk that was removed since. */
  savedDeskNumber(markerId: string): string | null {
    for (const floor of this.saved()?.floors ?? []) {
      const marker = floor.markers.find(candidate => candidate.id === markerId);
      if (marker) return readDeskMarker(marker)?.number ?? null;
    }
    return null;
  }

  /** Desk numbers of all desks but the one of the marker. */
  otherNumbers(markerId: string): ReadonlySet<string> {
    return new Set(
      this.desks()
        .filter(desk => desk.markerId !== markerId)
        .map(desk => desk.number)
    );
  }

  save() {
    const floorPlan = this.floorPlan();
    if (!floorPlan) return;
    this.layoutErrors.set([]);
    this.saveMutation.mutate({
      layout: this.plan(),
      version: floorPlan.version,
    });
  }

  discard() {
    const saved = this.saved();
    if (saved) this.plan.set(saved);
    this.layoutErrors.set([]);
  }

  /** Drops the own changes and loads the floor plan as changed by someone else. */
  reloadAfterConflict() {
    this.conflict.set(false);
    this.layoutErrors.set([]);
    this.loadedId = null;
    const saved = this.saved();
    if (saved) this.plan.set(saved);
    this.queryClient.invalidateQueries({
      queryKey: FLOOR_PLANS_KEYS.floorPlan(
        this.organizationId(),
        this.floorPlanId()
      ),
    });
  }

  /** Asks to leave the editor with unsaved changes; emits true to leave. */
  confirmLeave(): Observable<boolean> {
    if (!this.dirty()) return of(true);
    return this.confirmationService.open({
      title: `${I18N}.leaveConfirmation.title`,
      message: `${I18N}.leaveConfirmation.message`,
      params: { floorPlan: this.floorPlan()?.name },
    });
  }

  /** Stores a background image and returns its reference for `Floor.image`. */
  readonly uploadImage = async (file: File): Promise<string> => {
    try {
      const image = await lastValueFrom(
        this.floorPlansService.uploadImage(
          this.organizationId(),
          this.floorPlanId(),
          file,
          file.name
        )
      );
      return image.ref;
    } catch (error) {
      this.toastService.error({
        title: `${I18N}.errors.uploadImage`,
        message: (error as ApiError).message,
      });
      throw error;
    }
  };

  /** Resolves the stored background images of the floor plan. */
  readonly resolveImage = floorPlanImageResolver(
    this.floorPlansService,
    this.organizationId,
    this.floorPlanId
  );

  private reset(plan: FloorPlan) {
    this.saved.set(plan);
    this.plan.set(plan);
  }
}
