import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import {
  OrganizationRole,
  OrganizationRoleMapping,
} from '@vuestra/persons/api';
import { FloorPlansSection } from '../floor-plans/floor-plans-section';
import { DeskBookingSettingsCard } from './desk-booking-settings-card';
import { DeskPropertiesCard } from './desk-properties-card';
import { OrganizationDetailsStore } from './organization-details-store';
import { ROLE_VARIANTS } from './employee-tags';
import { OrganizationEmployeesCard } from './organization-employees-card';
import { OrganizationTeamsCard } from './organization-teams-card';
import { OrganizationTeamsStore } from './organization-teams-store';

/**
 * An organization with its employees, teams, floor plans and desk booking
 * settings. Admins and owners edit the organization and manage the employees
 * and teams, owners archive and restore it.
 */
@Component({
  selector: 'organization-details',
  imports: [
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    DeskBookingSettingsCard,
    DeskPropertiesCard,
    EmptyState,
    FloorPlansSection,
    FeatureShellActions,
    Icon,
    OrganizationEmployeesCard,
    OrganizationTeamsCard,
    SkeletonComponent,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.organizationDetails'">
      @if (organizationQuery.isPending()) {
        <vx-card class="gap-3 py-4">
          <vx-card-header class="gap-1 px-4">
            <vx-skeleton height="24px" width="240px" />
            <vx-skeleton height="14px" width="180px" />
          </vx-card-header>
        </vx-card>
      } @else if (store.notFound()) {
        <vx-empty-state
          icon="domain_disabled"
          [text]="t('notFoundText')"
          [title]="t('notFoundTitle')"
        />
      } @else if (organizationQuery.isError()) {
        <vx-api-error-box [query]="organizationQuery" />
      } @else if (organization(); as organization) {
        <ng-container *vxShellActions>
          @if (store.canManage()) {
            <button
              variant="outline"
              vx-button
              [disabled]="store.saving()"
              (click)="onEdit()"
            >
              <vx-icon>edit</vx-icon> {{ t('edit') }}
            </button>
          }
          @if (store.isOwner()) {
            @if (organization.status === 'ACTIVE') {
              <button
                variant="outline"
                vx-button
                [disabled]="store.saving()"
                (click)="onArchive()"
              >
                <vx-icon>archive</vx-icon> {{ t('archive') }}
              </button>
            } @else {
              <button
                variant="outline"
                vx-button
                [disabled]="store.saving()"
                (click)="onRestore()"
              >
                <vx-icon>unarchive</vx-icon> {{ t('restore') }}
              </button>
            }
          }
          <button
            variant="outline"
            vx-button
            [attr.aria-label]="t('refresh')"
            [disabled]="organizationQuery.isFetching()"
            (click)="refresh()"
          >
            <vx-icon>refresh</vx-icon>
          </button>
        </ng-container>

        <div class="flex flex-col gap-4">
          <vx-card class="gap-3 py-4">
            <vx-card-header class="gap-1 px-4">
              <vx-card-title class="text-xl">
                {{ organization.name }}
              </vx-card-title>
              <vx-card-subtitle>{{
                address() || t('noAddress')
              }}</vx-card-subtitle>
            </vx-card-header>
            <vx-card-content class="flex flex-wrap items-center gap-2 px-4">
              <vx-tag [variant]="roleVariant(organization.myRole)">
                {{ roleLabel(organization.myRole) | transloco }}
              </vx-tag>
              @if (organization.status === 'ARCHIVED') {
                <vx-tag variant="warning">{{ t('archived') }}</vx-tag>
              }
              @if (organization.email; as email) {
                <a
                  class="text-primary ml-2 flex items-center gap-1 text-sm hover:underline"
                  [href]="'mailto:' + email"
                >
                  <vx-icon class="text-base">mail</vx-icon> {{ email }}
                </a>
              }
            </vx-card-content>
          </vx-card>

          <organization-employees />

          <organization-teams />

          <organization-floor-plans [organization]="organization" />

          @if (organization.myRole !== 'EMPLOYEE') {
            <organization-desk-properties [organization]="organization" />
          }

          <organization-desk-booking-settings [organization]="organization" />
        </div>
      }
    </ng-container>
  `,
  providers: [OrganizationDetailsStore, OrganizationTeamsStore],
})
export class OrganizationDetails {
  protected readonly store = inject(OrganizationDetailsStore);

  protected readonly organizationQuery = this.store.organizationQuery;
  protected readonly organization = this.store.organization;

  protected readonly address = computed(() => {
    const address = this.organization()?.address;
    if (!address) {
      return '';
    }
    const street = [address.street, address.houseNumber]
      .filter(Boolean)
      .join(' ');
    const city = [address.zipCode, address.city].filter(Boolean).join(' ');
    return [street, city, address.region, address.country]
      .filter(Boolean)
      .join(', ');
  });

  protected roleLabel(role: OrganizationRole): string {
    return OrganizationRoleMapping[role];
  }

  protected roleVariant(role: OrganizationRole): TagVariant {
    return ROLE_VARIANTS[role];
  }

  onEdit() {
    const organization = this.organization();
    if (organization) {
      this.store
        .openEditDialog(organization)
        .subscribe(changes => this.store.updateMutation.mutate(changes));
    }
  }

  onArchive() {
    this.store
      .confirm('archiveConfirmation')
      .subscribe(() => this.store.archiveMutation.mutate());
  }

  onRestore() {
    this.store
      .confirm('restoreConfirmation')
      .subscribe(() => this.store.restoreMutation.mutate());
  }

  refresh() {
    this.store.reload();
  }
}
