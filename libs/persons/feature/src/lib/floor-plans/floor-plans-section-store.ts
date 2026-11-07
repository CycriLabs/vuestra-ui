import { computed, inject, Injectable, Injector, signal } from '@angular/core';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import {
  CreateFloorPlanDto,
  FloorPlanDto,
  OrganizationDto,
  UpdateFloorPlanDto,
} from '@vuestra/persons/api';
import {
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
  TEAMS_KEYS,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import {
  FloorPlanClosuresDialog,
  FloorPlanClosuresDialogData,
} from '../dialogs/floor-plan-closures-dialog';
import {
  FloorPlanDialog,
  FloorPlanDialogData,
} from '../dialogs/floor-plan-dialog';

const I18N = 'persons.floorPlans';

/**
 * The floor plans of an organization. Admins and owners of an active
 * organization create, rename and delete them; missing roles answer 403.
 */
@Injectable()
export class FloorPlansSectionStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly floorPlansService = inject(FloorPlansApiService);
  private readonly teamsService = inject(TeamsApiService);
  private readonly transloco = inject(TranslocoService);

  readonly organization = signal<OrganizationDto | null>(null);
  private readonly organizationId = computed(
    () => this.organization()?.id ?? ''
  );

  readonly floorPlansQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.floorPlansService.list(id)),
      enabled: !!id,
    };
  });

  readonly floorPlans = computed(() => this.floorPlansQuery.data()?.data ?? []);

  /** The teams floor plans can be restricted to. */
  readonly teamsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: TEAMS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.teamsService.list(id)),
      enabled: !!id,
    };
  });

  readonly teams = computed(() => this.teamsQuery.data()?.data ?? []);

  /** Admins and owners see all bookings, of archived organizations too. */
  readonly isAdmin = computed(() => {
    const role = this.organization()?.myRole;
    return !!role && role !== 'EMPLOYEE';
  });

  /** Admins and owners edit the floor plans of active organizations. */
  readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      !!organization &&
      organization.status === 'ACTIVE' &&
      organization.myRole !== 'EMPLOYEE'
    );
  });

  readonly createMutation = injectMutation(() => ({
    mutationFn: (floorPlan: CreateFloorPlanDto) =>
      lastValueFrom(
        this.floorPlansService.create(
          this.organizationId(),
          createPayload(floorPlan)
        )
      ),
    ...this.feedback('created', 'create'),
  }));

  readonly renameMutation = injectMutation(() => ({
    mutationFn: ({
      floorPlan,
      changes,
    }: {
      floorPlan: FloorPlanDto;
      changes: UpdateFloorPlanDto;
    }) =>
      lastValueFrom(
        this.floorPlansService.update(
          this.organizationId(),
          floorPlan.id,
          createPayload(changes)
        )
      ),
    ...this.feedback('renamed', 'rename'),
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (floorPlan: FloorPlanDto) =>
      lastValueFrom(
        this.floorPlansService.delete(this.organizationId(), floorPlan.id),
        { defaultValue: undefined }
      ),
    ...this.feedback('deleted', 'delete'),
  }));

  readonly saving = computed(
    () =>
      this.createMutation.isPending() ||
      this.renameMutation.isPending() ||
      this.deleteMutation.isPending()
  );

  openCreateDialog(): Observable<CreateFloorPlanDto> {
    return this.openDialog({});
  }

  openRenameDialog(floorPlan: FloorPlanDto): Observable<UpdateFloorPlanDto> {
    return this.openDialog({ floorPlan, teams: this.teams() });
  }

  /** The names of the teams the floor plan is restricted to, if any. */
  teamNames(floorPlan: FloorPlanDto): string {
    const teams = this.teams();
    return (floorPlan.teamIds ?? [])
      .map(id => teams.find(team => team.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  }

  /** Lists, adds and removes the closures of the floor plan. */
  openClosuresDialog(floorPlan: FloorPlanDto): Observable<void> {
    return this.dialogService.open<void, FloorPlanClosuresDialogData>(
      FloorPlanClosuresDialog,
      {
        injector: this.injector,
        data: { organizationId: this.organizationId(), floorPlan },
      }
    ).closed;
  }

  /** Asks to confirm deleting the floor plan with its desks and bookings. */
  confirmDelete(floorPlan: FloorPlanDto): Observable<boolean> {
    return this.confirmationService
      .open({
        title: `${I18N}.deleteConfirmation.title`,
        message: `${I18N}.deleteConfirmation.message`,
        params: { floorPlan: floorPlan.name, desks: floorPlan.deskCount },
      })
      .pipe(truthy());
  }

  private openDialog(
    data: FloorPlanDialogData
  ): Observable<UpdateFloorPlanDto> {
    return this.dialogService
      .open<
        UpdateFloorPlanDto | null,
        FloorPlanDialogData
      >(FloorPlanDialog, { injector: this.injector, data })
      .closed.pipe(truthy());
  }

  /** Toasts the outcome of a change and reads the floor plans again. */
  private feedback(success: string, failure: string) {
    return {
      onSuccess: (floorPlan: FloorPlanDto | void) => {
        this.toastService.success({
          message: `${I18N}.notifications.${success}`,
          params: { floorPlan: floorPlan?.name },
        });
        this.queryClient.invalidateQueries({
          queryKey: FLOOR_PLANS_KEYS.organization(this.organizationId()),
        });
      },
      onError: (error: ApiError) =>
        this.toastService.error({
          title: `${I18N}.errors.${failure}`,
          message: error.details.some(
            detail => detail.code === 'FLOOR_PLAN_TEAM_INVALID'
          )
            ? this.transloco.translate(`${I18N}.errors.teamInvalid`)
            : error.message,
        }),
    };
  }
}
