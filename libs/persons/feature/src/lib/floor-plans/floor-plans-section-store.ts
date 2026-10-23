import { computed, inject, Injectable, Injector, signal } from '@angular/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { injectQuery } from '@eam-js/core/http';
import {
  CreateFloorPlanDto,
  FloorPlanDto,
  OrganizationDto,
} from '@eam-js/persons/api';
import { FLOOR_PLANS_KEYS } from '@eam-js/persons/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { Observable } from 'rxjs';
import {
  FloorPlanDialog,
  FloorPlanDialogData,
} from '../dialogs/floor-plan-dialog';
import { mockFloorPlanList } from './mock-floor-plans';

const I18N = 'persons.floorPlans';

/**
 * The floor plans of an organization, on mock data until they are attached to
 * the API (#494). Admins and owners of an active organization manage them.
 */
@Injectable()
export class FloorPlansSectionStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);

  readonly organization = signal<OrganizationDto | null>(null);
  private readonly organizationId = computed(
    () => this.organization()?.id ?? ''
  );

  readonly floorPlansQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: FLOOR_PLANS_KEYS.list(id),
      queryFn: async () => {
        const data = mockFloorPlanList(id);
        return {
          data,
          meta: {
            count: data.length,
            filterCount: data.length,
            totalCount: data.length,
          },
        };
      },
      enabled: !!id,
    };
  });

  readonly floorPlans = computed(() => this.floorPlansQuery.data()?.data ?? []);

  /** Admins and owners edit the floor plans of active organizations. */
  readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      !!organization &&
      organization.status === 'ACTIVE' &&
      organization.myRole !== 'EMPLOYEE'
    );
  });

  openCreateDialog(): Observable<CreateFloorPlanDto> {
    return this.openDialog({});
  }

  openRenameDialog(floorPlan: FloorPlanDto): Observable<CreateFloorPlanDto> {
    return this.openDialog({ floorPlan });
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
  ): Observable<CreateFloorPlanDto> {
    return this.dialogService
      .open<
        CreateFloorPlanDto | null,
        FloorPlanDialogData
      >(FloorPlanDialog, { injector: this.injector, data })
      .closed.pipe(truthy());
  }
}
