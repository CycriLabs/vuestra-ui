import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TeamDto } from '@vuestra/persons/api';
import { OrganizationTeamsStore } from './organization-teams-store';

/**
 * The teams of the organization with their member count. Everybody sees the
 * members of a team; admins and owners of an active organization create,
 * rename and delete teams and add and remove members.
 */
@Component({
  selector: 'organization-teams',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    Icon,
    SkeletonComponent,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.teams'"
      class="gap-4 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title>{{ t('title') }}</vx-card-title>
        <vx-card-subtitle>{{ t('subtitle') }}</vx-card-subtitle>
        @if (store.canManage()) {
          <button
            class="self-start"
            data-test="create-team"
            size="sm"
            vx-button
            [disabled]="store.saving()"
            (click)="onCreate()"
          >
            <vx-icon>group_add</vx-icon> {{ t('create') }}
          </button>
        }
      </vx-card-header>

      <vx-card-content class="flex flex-col gap-2 px-4">
        @if (teamsQuery.isPending()) {
          <vx-skeleton height="48px" />
        } @else if (teamsQuery.isError()) {
          <vx-api-error-box [query]="teamsQuery" />
        } @else {
          @for (team of store.teams(); track team.id) {
            <div
              class="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
              data-team
            >
              <div class="flex min-w-0 flex-col">
                <span class="font-medium">{{ team.name }}</span>
                <span class="text-muted-foreground truncate text-sm">
                  {{ t('memberCount', { count: team.memberCount }) }}
                  @if (team.description) {
                    · {{ team.description }}
                  }
                </span>
              </div>
              <div class="flex shrink-0 items-center gap-1">
                <button
                  size="sm"
                  variant="outline"
                  vx-button
                  [attr.aria-label]="t('membersOf', { team: team.name })"
                  (click)="onMembers(team)"
                >
                  <vx-icon>groups</vx-icon> {{ t('members') }}
                </button>
                @if (store.canManage()) {
                  <button
                    size="icon"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('edit', { team: team.name })"
                    [disabled]="store.saving()"
                    (click)="onEdit(team)"
                  >
                    <vx-icon>edit</vx-icon>
                  </button>
                  <button
                    size="icon"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('delete', { team: team.name })"
                    [disabled]="store.saving()"
                    (click)="onDelete(team)"
                  >
                    <vx-icon>delete</vx-icon>
                  </button>
                }
              </div>
            </div>
          } @empty {
            <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
          }
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class OrganizationTeamsCard {
  protected readonly store = inject(OrganizationTeamsStore);
  protected readonly teamsQuery = this.store.teamsQuery;

  protected onCreate() {
    this.store
      .openCreateDialog()
      .subscribe(team => this.store.createMutation.mutate(team));
  }

  protected onEdit(team: TeamDto) {
    this.store
      .openEditDialog(team)
      .subscribe(changes =>
        this.store.updateMutation.mutate({ team, changes })
      );
  }

  protected onMembers(team: TeamDto) {
    this.store.openMembersDialog(team).subscribe();
  }

  protected onDelete(team: TeamDto) {
    this.store
      .confirmDelete(team)
      .subscribe(() => this.store.deleteMutation.mutate(team));
  }
}
