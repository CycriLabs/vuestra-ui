import { computed, inject, Injectable, Injector } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { SaveTeamDto, TeamDto } from '@vuestra/persons/api';
import {
  EMPLOYEES_KEYS,
  TEAMS_KEYS,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import {
  TeamDialog,
  TeamDialogData,
  TeamMembersDialog,
  TeamMembersDialogData,
} from '../dialogs/team-dialog';
import { OrganizationDetailsStore } from './organization-details-store';

const I18N = 'persons.teams';

/**
 * Where a team is used, from the details of a rejected deletion
 * (`TEAM_IN_USE`): the floor plan names and "<plan> / <desk>".
 */
export function teamUses(error: ApiError): string[] {
  return error.details
    .filter(detail => detail.code === 'TEAM_IN_USE')
    .map(detail => String(detail.value ?? detail.message));
}

/**
 * The teams of the organization of the {@link OrganizationDetailsStore}.
 * Admins and owners of an active organization create, rename and delete them
 * and manage their members; missing roles answer 403.
 */
@Injectable()
export class OrganizationTeamsStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly teamsService = inject(TeamsApiService);

  private readonly details = inject(OrganizationDetailsStore);

  private readonly organizationId = computed(
    () => this.details.organization()?.id ?? ''
  );

  readonly teamsQuery = injectQuery(() => {
    const id = this.organizationId();
    return {
      queryKey: TEAMS_KEYS.list(id),
      queryFn: () => lastValueFrom(this.teamsService.list(id)),
      enabled: !!id,
    };
  });

  readonly teams = computed(() => this.teamsQuery.data()?.data ?? []);

  /** Admins and owners manage the teams of active organizations. */
  readonly canManage = this.details.canManage;

  readonly createMutation = injectMutation(() => ({
    mutationFn: (team: SaveTeamDto) =>
      lastValueFrom(
        this.teamsService.create(this.organizationId(), createPayload(team))
      ),
    ...this.feedback('created', 'create'),
  }));

  readonly updateMutation = injectMutation(() => ({
    mutationFn: ({ team, changes }: { team: TeamDto; changes: SaveTeamDto }) =>
      lastValueFrom(
        this.teamsService.update(
          this.organizationId(),
          team.id,
          createPayload(changes)
        )
      ),
    ...this.feedback('updated', 'update'),
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (team: TeamDto) =>
      lastValueFrom(this.teamsService.delete(this.organizationId(), team.id), {
        defaultValue: undefined,
      }),
    ...this.feedback('deleted', 'delete'),
  }));

  readonly saving = computed(
    () =>
      this.createMutation.isPending() ||
      this.updateMutation.isPending() ||
      this.deleteMutation.isPending()
  );

  openCreateDialog(): Observable<SaveTeamDto> {
    return this.openDialog({});
  }

  openEditDialog(team: TeamDto): Observable<SaveTeamDto> {
    return this.openDialog({ team });
  }

  /** Lists the members; admins and owners add and remove them. */
  openMembersDialog(team: TeamDto): Observable<void> {
    return this.dialogService.open<void, TeamMembersDialogData>(
      TeamMembersDialog,
      {
        injector: this.injector,
        data: {
          organizationId: this.organizationId(),
          team,
          canManage: this.canManage(),
        },
      }
    ).closed;
  }

  confirmDelete(team: TeamDto): Observable<boolean> {
    return this.confirmationService
      .open({
        title: `${I18N}.deleteConfirmation.title`,
        message: `${I18N}.deleteConfirmation.message`,
        params: { team: team.name },
      })
      .pipe(truthy());
  }

  private openDialog(data: TeamDialogData): Observable<SaveTeamDto> {
    return this.dialogService
      .open<
        SaveTeamDto | null,
        TeamDialogData
      >(TeamDialog, { injector: this.injector, data })
      .closed.pipe(truthy());
  }

  /**
   * Toasts the outcome of a change and reads the teams and the employees,
   * which show their teams, again. A team still in use is explained with the
   * floor plans and desks restricted to it.
   */
  private feedback(success: string, failure: string) {
    return {
      onSuccess: (team: TeamDto | void) => {
        this.toastService.success({
          message: `${I18N}.notifications.${success}`,
          params: { team: team?.name },
        });
        this.queryClient.invalidateQueries({
          queryKey: TEAMS_KEYS.organization(this.organizationId()),
        });
        this.queryClient.invalidateQueries({
          queryKey: EMPLOYEES_KEYS.organization(this.organizationId()),
        });
      },
      onError: (error: ApiError) => {
        const uses = teamUses(error);
        const duplicate = error.details.some(
          detail => detail.code === 'TEAM_NAME_DUPLICATE'
        );
        this.toastService.error({
          title: `${I18N}.errors.${failure}`,
          message: uses.length
            ? this.transloco.translate(`${I18N}.errors.inUse`, {
                uses: uses.join(', '),
              })
            : duplicate
              ? this.transloco.translate(`${I18N}.errors.nameDuplicate`)
              : error.message,
        });
      },
    };
  }
}
