import { Component, computed, inject, input } from '@angular/core';
import {
  ADMINISTRATOR_ROLE,
  PrincipalDto,
  RoleDto,
  RoleMemberDto,
} from '@vuestra/access/api';
import { ACCESS_KEYS, AccessApiService } from '@vuestra/access/data-access';
import {
  injectCurrentPrincipal,
  PrincipalLabel,
  PrincipalPicker,
} from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Hint, Label } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';
import { RoleActions } from './role-actions';

/** The persons a role is assigned to; changes are saved right away. */
@Component({
  selector: 'role-members',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    Hint,
    Icon,
    Label,
    PrincipalLabel,
    PrincipalPicker,
    SkeletonDirective,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'roles'"
      role="region"
      [attr.aria-label]="t('persons')"
    >
      <vx-card-header>
        <vx-card-title>{{ t('persons') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content class="flex flex-col gap-4">
        @if (role().defaultForAll) {
          <p class="text-muted-foreground text-sm">{{ t('everyoneHint') }}</p>
        } @else if (query.isError()) {
          <vx-api-error-box [query]="query" />
        } @else if (query.isSuccess()) {
          <div class="flex flex-col gap-2">
            <label for="role-assign" vxLabel>{{ t('assign') }}</label>
            <principal-picker
              id="role-assign"
              type="PERSON"
              [exclude]="members()"
              [extra]="me()"
              [placeholder]="t('assignPlaceholder')"
              (picked)="onAssign($event)"
            />
            <vx-hint>{{ t('assignHint') }}</vx-hint>
          </div>

          <ul class="flex flex-col gap-3">
            @for (member of members(); track member.id) {
              <li class="flex items-center gap-2">
                <principal-label class="flex-1" [principal]="member" />
                <button
                  size="icon-s"
                  type="button"
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('unassign', { name: nameOf(member) })"
                  [disabled]="lastAdministrator() || busy()"
                  (click)="onUnassign(member)"
                >
                  <vx-icon size="s">close</vx-icon>
                </button>
              </li>
            } @empty {
              <li class="text-muted-foreground text-sm">
                {{ t('notAssigned') }}
              </li>
            }
          </ul>
          @if (lastAdministrator()) {
            <vx-hint>{{ t('lastAdministratorHint') }}</vx-hint>
          }
        } @else {
          <div *vxSkeleton="true; height: '120px'"></div>
        }
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class RoleMembers {
  readonly role = input.required<RoleDto>();

  private readonly client = inject(AccessApiService);
  private readonly actions = inject(RoleActions);
  private readonly transloco = inject(TranslocoService);
  protected readonly me = injectCurrentPrincipal();

  protected readonly query = injectQuery(() => ({
    queryKey: ACCESS_KEYS.roleMembers(this.role().id),
    queryFn: () => lastValueFrom(this.client.roleMembers(this.role().id)),
    enabled: !this.role().defaultForAll,
  }));
  protected readonly members = computed(() =>
    (this.query.data()?.data ?? []).map(toPrincipal)
  );
  /** Someone has to be able to manage the roles. */
  protected readonly lastAdministrator = computed(
    () => this.role().code === ADMINISTRATOR_ROLE && this.members().length === 1
  );
  protected readonly busy = computed(
    () =>
      this.actions.assignMutation.isPending() ||
      this.actions.unassignMutation.isPending()
  );

  protected nameOf(member: PrincipalDto): string {
    return member.name ?? this.transloco.translate('roles.unknownPerson');
  }

  protected onAssign(person: PrincipalDto) {
    this.actions.assignMutation.mutate({
      role: this.role(),
      personId: person.id,
    });
  }

  protected onUnassign(member: PrincipalDto) {
    this.actions.unassign(this.role(), {
      id: member.id,
      name: this.nameOf(member),
      me: member.id === this.me()?.id,
    });
  }
}

function toPrincipal(member: RoleMemberDto): PrincipalDto {
  const name = [member.firstName, member.lastName].filter(Boolean).join(' ');
  return {
    type: 'PERSON',
    id: member.personId,
    name: name || member.email,
    email: member.email,
    unknown: !name && !member.email,
  };
}
