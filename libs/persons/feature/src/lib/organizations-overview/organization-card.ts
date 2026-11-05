import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import {
  OrganizationDto,
  OrganizationRole,
  OrganizationRoleMapping,
} from '@vuestra/persons/api';

const ROLE_VARIANTS: Record<OrganizationRole, TagVariant> = {
  OWNER: 'primary',
  ADMIN: 'info',
  EMPLOYEE: 'default',
};

@Component({
  selector: 'organization-card',
  imports: [
    RouterLink,
    CardImports,
    Icon,
    Tag,
    TranslocoDirective,
    TranslocoPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.organizationsOverview'">
      <a
        class="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
        [routerLink]="['/organizations', organization().id]"
      >
        <vx-card
          class="hover:bg-muted/40 h-full w-full gap-4 py-4"
          [class.opacity-60]="archived()"
        >
          <vx-card-header class="gap-1 px-4">
            <vx-card-title class="truncate">
              {{ organization().name }}
            </vx-card-title>
            <vx-card-subtitle class="truncate">
              {{ organization().address?.city || t('noCity') }}
            </vx-card-subtitle>
          </vx-card-header>

          <vx-card-content class="flex items-center gap-2 px-4">
            <vx-tag [variant]="roleVariant()">
              {{ roleLabel() | transloco }}
            </vx-tag>
            @if (archived()) {
              <vx-tag variant="warning">{{ t('archived') }}</vx-tag>
            }
            <span
              class="text-muted-foreground ml-auto flex items-center gap-1 text-xs tabular-nums"
            >
              <vx-icon class="text-base">group</vx-icon>
              {{
                t(employeeCountKey(), { count: organization().employeeCount })
              }}
            </span>
          </vx-card-content>
        </vx-card>
      </a>
    </ng-container>
  `,
  host: { class: 'block' },
})
export class OrganizationCard {
  readonly organization = input.required<OrganizationDto>();

  protected readonly archived = computed(
    () => this.organization().status === 'ARCHIVED'
  );
  protected readonly roleLabel = computed(
    () => OrganizationRoleMapping[this.organization().myRole]
  );
  /** There is no plural support in the translations, so one has its own key. */
  protected readonly employeeCountKey = computed(() =>
    this.organization().employeeCount === 1 ? 'oneEmployee' : 'employeeCount'
  );
  protected readonly roleVariant = computed(
    () => ROLE_VARIANTS[this.organization().myRole]
  );
}
