import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RoleDto } from '@vuestra/access/api';
import { ACCESS_KEYS, AccessApiService } from '@vuestra/access/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateRoleDialog } from './create-role-dialog';

/** All roles with the number of their permissions and persons. */
@Component({
  selector: 'roles-overview',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    FeatureShellActions,
    Icon,
    RouterLink,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'roles'">
      <ng-container *vxShellActions>
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('create') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="query.isFetching()"
          (click)="query.refetch()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (query.isError()) {
        <vx-api-error-box [query]="query" />
      } @else {
        <vx-card flush>
          <vx-data-table
            emptyLabel="roles.noRoles"
            loadingLabel="roles.loading"
            [columns]="columns"
            [data]="roles()"
            [loading]="query.isLoading()"
            [paginate]="false"
            [rowId]="rowId"
          >
            <ng-template let-role vxCellDef="name">
              <div class="flex min-w-0 flex-col">
                <span class="flex flex-wrap items-center gap-2">
                  <a
                    class="font-medium hover:underline"
                    [routerLink]="[role.id]"
                  >
                    {{ role.name }}
                  </a>
                  @if (role.system) {
                    <vx-tag>{{ t('system') }}</vx-tag>
                  }
                </span>
                @if (role.description) {
                  <span class="text-muted-foreground line-clamp-2 text-xs">
                    {{ role.description }}
                  </span>
                }
              </div>
            </ng-template>

            <ng-template let-role vxCellDef="permissions">
              {{ role.allPermissions ? t('all') : role.permissions.length }}
            </ng-template>

            <ng-template let-role vxCellDef="persons">
              {{ role.defaultForAll ? t('everyone') : role.assignmentCount }}
            </ng-template>
          </vx-data-table>
        </vx-card>
      }
    </ng-container>
  `,
})
export class RolesOverview {
  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);
  private readonly client = inject(AccessApiService);

  protected readonly query = injectQuery(() => ({
    queryKey: ACCESS_KEYS.roleList(),
    queryFn: () => lastValueFrom(this.client.roles()),
  }));
  protected readonly roles = computed(() => this.query.data()?.data ?? []);

  protected readonly columns: TableColumn<RoleDto>[] = [
    templateColumn<RoleDto>('name', 'roles.name'),
    templateColumn<RoleDto>('permissions', 'roles.permissions'),
    templateColumn<RoleDto>('persons', 'roles.persons'),
  ];

  protected readonly rowId = (role: RoleDto) => role.id;

  /** Creates a role and opens it to choose permissions and persons. */
  protected onCreate() {
    this.dialog
      .open<RoleDto>(CreateRoleDialog)
      .closed.pipe(truthy())
      .subscribe(role => this.router.navigate(['/users', 'roles', role.id]));
  }
}
