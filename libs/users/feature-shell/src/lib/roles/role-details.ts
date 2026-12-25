import { Component, computed, inject } from '@angular/core';
import { ACCESS_KEYS, AccessApiService } from '@vuestra/access/data-access';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import {
  FeatureShellActions,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { injectParams } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { RoleActions } from './role-actions';
import { RoleForm } from './role-form';
import { RoleMembers } from './role-members';

export const PATH_PARAM_ROLE_ID = 'roleId';

/** A role with its settings, permissions and the persons who have it. */
@Component({
  selector: 'role-details',
  imports: [
    ApiErrorBox,
    Button,
    EmptyState,
    FeatureShellActions,
    FeatureShellTags,
    FeatureShellTitle,
    Icon,
    RoleForm,
    RoleMembers,
    SkeletonDirective,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'roles'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="query.isLoading(); width: '200px'">
          {{ role()?.name ?? t('role') }}
        </span>
      </ng-container>

      @if (role(); as role) {
        <ng-container *vxShellTags>
          @if (role.system) {
            <vx-tag>{{ t('system') }}</vx-tag>
          }
        </ng-container>
        @if (!role.system) {
          <button
            *vxShellActions
            variant="outline"
            vx-button
            (click)="actions.delete(role)"
          >
            <vx-icon>delete</vx-icon> {{ t('delete') }}
          </button>
        }

        <div class="grid items-start gap-4 lg:grid-cols-3">
          <role-form class="lg:col-span-2" [role]="role" />
          <role-members [role]="role" />
        </div>
      } @else if (notFound()) {
        <vx-empty-state
          icon="search_off"
          [text]="t('notFoundText')"
          [title]="t('notFound')"
        />
      } @else if (query.isError()) {
        <vx-api-error-box [query]="query" />
      } @else {
        <div *vxSkeleton="true; height: '320px'"></div>
      }
    </ng-container>
  `,
  providers: [RoleActions],
})
export class RoleDetails {
  private readonly client = inject(AccessApiService);
  private readonly roleId = injectParams<string>(PATH_PARAM_ROLE_ID);
  protected readonly actions = inject(RoleActions);

  protected readonly query = injectQuery(() => {
    const id = this.roleId() ?? '';
    return {
      queryKey: ACCESS_KEYS.role(id),
      queryFn: () => lastValueFrom(this.client.role(id)),
      enabled: !!id,
    };
  });
  protected readonly role = computed(() => this.query.data());
  protected readonly notFound = computed(
    () => this.query.error()?.status === 404
  );

  constructor() {
    injectBreadcrumbLabel(() => this.role()?.name);
  }
}
