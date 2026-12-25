import { Component, effect, inject } from '@angular/core';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import { AccountAvatar } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateAccountDialog,
  CreateAccountDialogData,
} from '../../create-account-dialog';
import { injectShareAccount } from '../../share-account';

@Component({
  selector: 'portfolio-management',
  imports: [
    HasPermission,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    FeatureShellActions,
    SkeletonComponent,
    Switch,
    AccountAvatar,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button
          *hasPermission="'accounting.accounts.create'"
          vx-button
          (click)="onCreate()"
        >
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-account') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="onRefresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (query.isError()) {
        <vx-api-error-box [query]="query" />
      } @else if (query.isSuccess()) {
        <vx-card>
          <vx-card-content>
            @if (entities().length === 0) {
              <vx-empty-state
                icon="wallet"
                [text]="t('sec-settings.no-accounts-description')"
                [title]="t('sec-settings.no-accounts')"
              >
                <div class="flex gap-2" slot="actions">
                  <button
                    *hasPermission="'accounting.accounts.create'"
                    vx-button
                    (click)="onCreate()"
                  >
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-account') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              @for (entity of entities(); track entity.id) {
                <div class="flex items-center gap-2">
                  <div>
                    <account-avatar class="order-first" [account]="entity" />
                  </div>

                  <div class="flex grow flex-col">
                    <span class="text-base font-bold">{{ entity.name }}</span>
                    <span>{{ entity.description || '&nbsp;' }}</span>
                  </div>

                  <vx-switch
                    [checked]="entity.status === 'ACTIVE'"
                    [disabled]="!writableIds().has(entity.id)"
                    (checkedChange)="onStatusChange(entity)"
                  />

                  <button
                    variant="outline"
                    vx-button
                    [attr.aria-label]="
                      t('sec-settings.share-account', { name: entity.name })
                    "
                    [disabled]="!manageableIds().has(entity.id)"
                    (click)="onShare(entity)"
                  >
                    <vx-icon>group_add</vx-icon>
                  </button>

                  <button
                    variant="outline"
                    vx-button
                    [attr.aria-label]="t('actions.details')"
                    [disabled]="!writableIds().has(entity.id)"
                    (click)="onSelect(entity)"
                  >
                    <vx-icon>more_horiz</vx-icon>
                  </button>
                </div>

                @if (!$last) {
                  <vx-divider />
                }
              }
            }
          </vx-card-content>
        </vx-card>
      } @else if (query.isLoading()) {
        <vx-card appearance="outlined">
          <vx-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="flex items-center justify-between">
                <vx-skeleton height="26px" type="vx-tag" width="200px" />
                <vx-skeleton size="40px" type="circle" />
              </div>

              @if (!$last) {
                <vx-divider />
              }
            }
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
})
export class PortfolioManagement {
  private readonly dialogService = inject(Dialog);
  private readonly store = inject(AccountsStore);
  private readonly shareAccount = injectShareAccount();

  protected readonly query = this.store.accountsQuery;
  protected readonly entities = this.store.entities;
  protected readonly writableIds = this.store.writableIds;
  protected readonly manageableIds = this.store.manageableIds;

  constructor() {
    effect(() => {
      const selectedEntity = this.store.selectedEntity();
      // a link may point to an account the user can only view
      if (selectedEntity && this.store.canEdit()) {
        this.onModify(selectedEntity);
      }
    });
  }

  onCreate() {
    this.dialogService
      .open<boolean, void>(CreateAccountDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: AccountDto) {
    this.store.selectEntity(entity);
  }

  onShare(entity: AccountDto) {
    this.shareAccount(entity).subscribe(() => this.store.reload());
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: AccountDto) {
    this.dialogService
      .open<boolean, CreateAccountDialogData>(CreateAccountDialog, {
        data: { entity },
      })
      .closed.subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }

  onStatusChange(entity: AccountDto) {
    this.store.statusMutation.mutate({
      id: entity.id,
      payload: {
        status: entity.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      },
    });
  }
}
