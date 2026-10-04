import { Component, computed, inject, Injector } from '@angular/core';
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { SecurityDto } from '@eam-js/finances/api';
import {
  INVESTMENTS_KEYS,
  SECURITIES_KEYS,
  SecuritiesApiService,
} from '@eam-js/finances/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import {
  SecurityDialog,
  SecurityDialogData,
  SecurityPriceDialog,
  SecurityPriceDialogData,
} from '../../security-dialog';

@Component({
  selector: 'securities-management',
  imports: [
    TranslocoDirective,
    Badge,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    MenuImports,
    NotificationBox,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-investments'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button eamx-button (click)="onCreate()">
          <eamx-icon>add</eamx-icon> {{ t('add-security') }}
        </button>
        <button eamx-button (click)="reload()">
          <eamx-icon>refresh</eamx-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (query.error(); as error) {
        <eamx-notification-box type="error">
          {{ error.message }}
        </eamx-notification-box>
      } @else if (query.isSuccess()) {
        <eamx-card>
          <eamx-card-content>
            @for (security of securities(); track security.id) {
              <div class="flex items-center gap-3">
                <div class="flex min-w-0 grow flex-col">
                  <span class="flex items-center gap-2">
                    <span class="font-medium">{{ security.ticker }}</span>
                    <span class="truncate">{{ security.name }}</span>
                  </span>
                  <span class="eamx-text-muted-xs">
                    {{ security.currency }}
                    @if (security.isin) {
                      · {{ security.isin }}
                    }
                    @if (security.exchangeOperatingMic) {
                      · {{ security.exchangeOperatingMic }}
                    }
                  </span>
                </div>
                @if (security.assetSubClass) {
                  <eamx-badge
                    [label]="t('asset-sub-classes.' + security.assetSubClass)"
                  />
                } @else if (security.assetClass) {
                  <eamx-badge
                    [label]="t('asset-classes.' + security.assetClass)"
                  />
                }

                <button
                  eamx-button
                  variant="none"
                  [attr.aria-label]="
                    t('security-actions', { ticker: security.ticker })
                  "
                  [eamxMenuTrigger]="securityMenu"
                >
                  <eamx-icon>more_horiz</eamx-icon>
                </button>
                <eamx-menu #securityMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button
                      eamxMenuItem
                      value="edit"
                      (click)="onEdit(security)"
                    >
                      <eamx-icon>edit</eamx-icon>
                      <span>{{ t('edit-security') }}</span>
                    </button>
                    <button
                      eamxMenuItem
                      value="price"
                      (click)="onUpdatePrice(security)"
                    >
                      <eamx-icon>price_change</eamx-icon>
                      <span>{{ t('update-price') }}</span>
                    </button>
                  </ng-template>
                </eamx-menu>
              </div>

              @if (!$last) {
                <eamx-divider />
              }
            } @empty {
              <eamx-empty-state
                icon="candlestick_chart"
                [text]="t('no-securities-description')"
                [title]="t('no-securities')"
              >
                <div class="flex gap-2" slot="actions">
                  <button eamx-button (click)="onCreate()">
                    <eamx-icon>add</eamx-icon>
                    {{ t('add-security') }}
                  </button>
                </div>
              </eamx-empty-state>
            }
          </eamx-card-content>
        </eamx-card>
      } @else {
        <eamx-card>
          <eamx-card-content class="flex flex-col gap-3">
            @for (i of [1, 2, 3]; track i) {
              <eamx-skeleton height="2.5rem" width="100%" />
            }
          </eamx-card-content>
        </eamx-card>
      }
    </ng-container>
  `,
})
export class SecuritiesManagement {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(SecuritiesApiService);

  protected readonly query = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));
  protected readonly securities = computed(() =>
    [...(this.query.data()?.data ?? [])].sort((a, b) =>
      a.ticker.localeCompare(b.ticker)
    )
  );

  onCreate() {
    this.openSecurityDialog({});
  }

  onEdit(entity: SecurityDto) {
    this.openSecurityDialog({ entity });
  }

  onUpdatePrice(security: SecurityDto) {
    this.dialogService
      .open<boolean, SecurityPriceDialogData>(SecurityPriceDialog, {
        data: {
          securityId: security.id,
          ticker: security.ticker,
          currency: security.currency,
        },
        width: '480px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(() =>
        // positions are valued with the latest price
        this.queryClient.invalidateQueries({
          queryKey: INVESTMENTS_KEYS.all(),
        })
      );
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: SECURITIES_KEYS.all() });
  }

  private openSecurityDialog(data: SecurityDialogData) {
    this.dialogService
      .open<SecurityDto | null, SecurityDialogData>(SecurityDialog, {
        data,
        width: '640px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(() => this.reload());
  }
}
