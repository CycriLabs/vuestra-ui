import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { Switch } from '@eam-js/components/switch';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto, AccountStatus } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateAccountDialog,
  CreateAccountDialogData,
} from '../../create-account-dialog';

@Component({
  selector: 'portfolio-management',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Avatar,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    SkeletonComponent,
    Switch,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-account') }}
        </button>
        <button vx-button (click)="onRefresh()">
          <vx-icon>refresh</vx-icon>
        </button>
      </vx-heading-actions-portal>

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
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-account') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              @for (entity of entities(); track entity.id) {
                <div class="flex items-center">
                  <div class="mr-2">
                    <vx-avatar
                      shape="circle"
                      [label]="entity.name"
                      [shortLabel]="true"
                    />
                  </div>

                  <div class="flex grow flex-col">
                    <span class="vx-text-base vx-text-bold">{{
                      entity.name
                    }}</span>
                    <span>{{ entity.description || '&nbsp;' }}</span>
                  </div>

                  <vx-switch
                    [checked]="entity.status === 'ACTIVE'"
                    (checkedChange)="onStatusChange(entity)"
                  />

                  <button
                    variant="outline"
                    vx-button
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
                <vx-skeleton height="26px" type="vx-badge" width="200px" />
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioManagement {
  private readonly dialogService = inject(Dialog);
  private readonly store = inject(AccountsStore);

  protected readonly query = this.store.accountsQuery;
  protected readonly entities = this.store.entities;

  constructor() {
    effect(() => {
      const selectedEntity = this.store.selectedEntity();
      if (selectedEntity) {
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
        status:
          entity.status === 'ACTIVE'
            ? AccountStatus.INACTIVE
            : AccountStatus.ACTIVE,
      },
    });
  }
}
