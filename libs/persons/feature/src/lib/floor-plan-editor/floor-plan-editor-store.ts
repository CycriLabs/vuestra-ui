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
} from '@eam-js/components/floor-editor';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import { ApiError, injectQuery } from '@eam-js/core/http';
import { FloorPlanDto, readDeskMarker } from '@eam-js/persons/api';
import {
  FLOOR_PLANS_KEYS,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@eam-js/persons/data-access';
import { lastValueFrom, Observable, of } from 'rxjs';
import { mockFloorPlans } from '../floor-plans/mock-floor-plans';
import { PATH_PARAM_ORGANIZATION_ID } from '../organization-details/organization-details-store';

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
 * The layout of a floor plan being edited, on mock data until it is attached
 * to the API (#494). Tracks unsaved changes against the last saved layout.
 */
@Injectable()
export class FloorPlanEditorStore {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly organizationsService = inject(OrganizationsApiService);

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
      queryFn: async (): Promise<FloorPlanDto> => {
        const floorPlan = mockFloorPlans(organizationId).find(
          candidate => candidate.id === floorPlanId
        );
        if (!floorPlan) {
          throw new ApiError('Floor plan not found', 404);
        }
        return floorPlan;
      },
      enabled: !!organizationId && !!floorPlanId,
      retry: false,
    };
  });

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
  readonly saving = signal(false);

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

  /** In-memory images of the mock upload, by reference. */
  private readonly images = new Map<string, Blob>();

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

  /** Desk numbers of all desks but the one of the marker. */
  otherNumbers(markerId: string): ReadonlySet<string> {
    return new Set(
      this.desks()
        .filter(desk => desk.markerId !== markerId)
        .map(desk => desk.number)
    );
  }

  save() {
    // stored once attached to the API (#494)
    this.saved.set(this.plan());
    this.toastService.success({
      message: `${I18N}.notifications.saved`,
      params: { floorPlan: this.floorPlan()?.name },
    });
  }

  discard() {
    const saved = this.saved();
    if (saved) this.plan.set(saved);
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

  /** Mock upload: keeps the image in memory until it is attached to the API (#494). */
  readonly uploadImage = async (file: File): Promise<string> => {
    const ref = `mock-image:${this.images.size + 1}`;
    this.images.set(ref, file);
    return ref;
  };

  readonly resolveImage = async (ref: string): Promise<string> => {
    const image = this.images.get(ref);
    if (!image) throw new Error(`Unknown image ${ref}`);
    return URL.createObjectURL(image);
  };

  private reset(plan: FloorPlan) {
    this.saved.set(plan);
    this.plan.set(plan);
  }
}
