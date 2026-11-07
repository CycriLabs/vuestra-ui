import { Component, computed, inject, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TeamDto, TeamMemberDto } from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  EMPLOYEES_KEYS,
  EmployeesApiService,
  FLOOR_PLANS_KEYS,
  TEAMS_KEYS,
  TeamsApiService,
} from '@vuestra/persons/data-access';
import { lastValueFrom } from 'rxjs';
import { today } from '../../desk-booking/desk-booking-model';

const I18N = 'persons.teamMembersDialog';
/** Employees offered to add; organizations are expected to be smaller. */
const MAX_EMPLOYEES = 500;

export interface TeamMembersDialogData {
  organizationId: string;
  team: TeamDto;
  /** Admins and owners of active organizations add and remove members. */
  canManage: boolean;
}

/**
 * The members of a team. Admins and owners add employees (several at once)
 * and remove members; everybody else sees the members only.
 */
@Component({
  selector: 'team-members-dialog',
  imports: [
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Select,
    SkeletonComponent,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.teamMembersDialog'">
      <div icon="groups" vx-dialog-title>
        {{ t('title', { team: data.team.name }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (data.canManage) {
            <div class="flex items-end gap-2">
              <vx-form-field class="grow">
                <label for="team-members-add" vxLabel>{{ t('add') }}</label>
                <vx-select
                  bindLabel="label"
                  bindValue="value"
                  id="team-members-add"
                  [items]="candidates()"
                  [loading]="employeesQuery.isPending()"
                  [multiple]="true"
                  [placeholder]="t('addPlaceholder')"
                  [value]="selected()"
                  (valueChange)="selected.set($any($event) ?? [])"
                />
              </vx-form-field>
              <button
                data-test="add-members"
                type="button"
                vx-button
                [disabled]="!selected().length || addMutation.isPending()"
                (click)="onAdd()"
              >
                <vx-icon>person_add</vx-icon> {{ t('addButton') }}
              </button>
            </div>
          }

          <section class="flex flex-col gap-2" [attr.aria-label]="t('list')">
            @if (teamQuery.isPending()) {
              <vx-skeleton height="40px" />
            } @else if (teamQuery.isError()) {
              <vx-api-error-box [query]="teamQuery" />
            } @else {
              @for (member of members(); track member.employmentId) {
                <div
                  class="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
                  data-member
                >
                  <div class="flex min-w-0 flex-col">
                    <span class="flex items-center gap-2 font-medium">
                      {{ name(member) }}
                      @if (isFormer(member)) {
                        <vx-tag>{{ t('former') }}</vx-tag>
                      }
                    </span>
                    @if (member.jobTitle || member.email) {
                      <span class="text-muted-foreground truncate text-sm">
                        {{ member.jobTitle || member.email }}
                      </span>
                    }
                  </div>
                  @if (data.canManage) {
                    <button
                      size="icon"
                      variant="none"
                      vx-button
                      [attr.aria-label]="t('remove', { name: name(member) })"
                      [disabled]="removeMutation.isPending()"
                      (click)="removeMutation.mutate(member)"
                    >
                      <vx-icon>person_remove</vx-icon>
                    </button>
                  }
                </div>
              } @empty {
                <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
              }
            }
          </section>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class TeamMembersDialog {
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  protected readonly data = inject<TeamMembersDialogData>(DIALOG_DATA);
  private readonly teamsService = inject(TeamsApiService);
  private readonly employeesService = inject(EmployeesApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  /** Employments selected to add. */
  protected readonly selected = signal<string[]>([]);

  protected readonly teamQuery = injectQuery(() => ({
    queryKey: TEAMS_KEYS.team(this.data.organizationId, this.data.team.id),
    queryFn: () =>
      lastValueFrom(
        this.teamsService.read(this.data.organizationId, this.data.team.id)
      ),
  }));

  protected readonly employeesQuery = injectQuery(() => {
    const params = { $top: MAX_EMPLOYEES };
    return {
      queryKey: EMPLOYEES_KEYS.list(this.data.organizationId, params),
      queryFn: () =>
        lastValueFrom(
          this.employeesService.list(this.data.organizationId, params)
        ),
      enabled: this.data.canManage,
    };
  });

  protected readonly members = computed(
    () => this.teamQuery.data()?.members ?? []
  );

  /** Current employees who are no members yet, by name. */
  protected readonly candidates = computed(() => {
    const members = new Set(this.members().map(member => member.employmentId));
    return (this.employeesQuery.data()?.data ?? [])
      .filter(employee => !members.has(employee.employmentId))
      .map(employee => ({
        value: employee.employmentId,
        label: this.name(employee),
      }));
  });

  protected readonly addMutation = injectMutation(() => ({
    mutationFn: (employmentIds: string[]) =>
      lastValueFrom(
        this.teamsService.addMembers(
          this.data.organizationId,
          this.data.team.id,
          createPayload({ employmentIds })
        )
      ),
    onSuccess: (team: TeamDto) => {
      this.selected.set([]);
      this.queryClient.setQueryData(
        TEAMS_KEYS.team(this.data.organizationId, this.data.team.id),
        team
      );
      this.changed('added');
    },
    onError: (error: ApiError) => this.failed('add', error),
  }));

  protected readonly removeMutation = injectMutation(() => ({
    mutationFn: (member: TeamMemberDto) =>
      lastValueFrom(
        this.teamsService.removeMember(
          this.data.organizationId,
          this.data.team.id,
          member.employmentId
        ),
        { defaultValue: undefined }
      ),
    onSuccess: () => this.changed('removed'),
    onError: (error: ApiError) => this.failed('remove', error),
  }));

  protected onAdd() {
    this.addMutation.mutate(this.selected());
  }

  protected name(person: {
    firstName: string;
    lastName?: string | null;
  }): string {
    return [person.firstName, person.lastName].filter(Boolean).join(' ');
  }

  /** Members whose employment ended before today. */
  protected isFormer(member: TeamMemberDto): boolean {
    return !!member.endDate && member.endDate < today();
  }

  /**
   * The team, the employees' teams and the restrictions of the booking page
   * depend on the members.
   */
  private changed(notification: 'added' | 'removed') {
    this.toastService.success({
      message: `${I18N}.notifications.${notification}`,
      params: { team: this.data.team.name },
    });
    const organizationId = this.data.organizationId;
    this.queryClient.invalidateQueries({
      queryKey: TEAMS_KEYS.organization(organizationId),
    });
    this.queryClient.invalidateQueries({
      queryKey: EMPLOYEES_KEYS.organization(organizationId),
    });
    this.queryClient.invalidateQueries({
      queryKey: FLOOR_PLANS_KEYS.organization(organizationId),
    });
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
  }

  private failed(action: 'add' | 'remove', error: ApiError) {
    const notEmployed = error.details.some(
      detail => detail.code === 'TEAM_MEMBER_NOT_EMPLOYED'
    );
    this.toastService.error({
      title: `${I18N}.errors.${action}`,
      message: notEmployed
        ? this.transloco.translate(`${I18N}.errors.notEmployed`)
        : error.message,
    });
  }
}
