import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { RepeatPipe } from '@vuestra/components/repeat';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { OrganizationCard } from './organization-card';
import { OrganizationCardSkeleton } from './organization-card-skeleton';
import { OrganizationsOverviewStore } from './organizations-overview-store';

/**
 * The organizations of the current user, as cards with role and number of
 * employees; archived organizations are shown on request.
 */
@Component({
  selector: 'organizations-overview',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    FeatureShellActions,
    Icon,
    RepeatPipe,
    Switch,
    OrganizationCard,
    OrganizationCardSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.organizationsOverview'">
      <ng-container *vxShellActions>
        <button
          vx-button
          [disabled]="createMutation.isPending()"
          (click)="createOrganization()"
        >
          <vx-icon>add</vx-icon> {{ t('create') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="organizationsQuery.isFetching()"
          (click)="refresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-end gap-2">
          <label class="text-sm" for="organizations-show-archived">
            {{ t('showArchived') }}
          </label>
          <vx-switch
            id="organizations-show-archived"
            [(checked)]="showArchived"
          />
        </div>

        @if (organizationsQuery.isPending()) {
          <div
            class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3"
          >
            @for (i of 6 | repeat; track i) {
              <organization-card-skeleton />
            }
          </div>
        } @else if (organizationsQuery.isError()) {
          <vx-api-error-box [query]="organizationsQuery" />
        } @else {
          <div
            class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3"
          >
            @for (organization of organizations(); track organization.id) {
              <organization-card [organization]="organization" />
            } @empty {
              <vx-empty-state
                class="col-span-full"
                icon="domain"
                [text]="t('emptyText')"
                [title]="t('emptyTitle')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="createOrganization()">
                    <vx-icon>add</vx-icon> {{ t('createFirst') }}
                  </button>
                </div>
              </vx-empty-state>
            }
          </div>
        }
      </div>
    </ng-container>
  `,
  providers: [OrganizationsOverviewStore],
})
export class OrganizationsOverview {
  private readonly store = inject(OrganizationsOverviewStore);

  protected readonly organizationsQuery = this.store.organizationsQuery;
  protected readonly organizations = computed(
    () => this.organizationsQuery.data() ?? []
  );
  protected readonly showArchived = this.store.showArchived;
  protected readonly createMutation = this.store.createMutation;

  createOrganization() {
    this.store
      .openCreateDialog()
      .subscribe(organization => this.createMutation.mutate(organization));
  }

  refresh() {
    this.store.reload();
  }
}
