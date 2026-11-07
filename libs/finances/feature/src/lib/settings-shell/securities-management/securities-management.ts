import { Component, computed, inject, Injector } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@vuestra/core/l10n';
import { SecurityDto } from '@vuestra/finances/api';
import { SecurityAvatar } from '@vuestra/finances/ui';
import {
  INVESTMENTS_KEYS,
  SECURITIES_KEYS,
  SecuritiesApiService,
} from '@vuestra/finances/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import {
  SecurityDialog,
  SecurityDialogData,
  SecurityFundamentalsDialog,
  SecurityFundamentalsDialogData,
  SecurityPriceDialog,
  SecurityPriceDialogData,
} from '../../security-dialog';
import { WatchlistStore } from '../../watchlist.store';

@Component({
  selector: 'securities-management',
  imports: [
    TranslocoDirective,
    Tag,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    FeatureShellActions,
    MenuImports,
    NotificationBox,
    SecurityAvatar,
    SkeletonComponent,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-investments'">
      <ng-container *vxShellActions>
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('add-security') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          (click)="reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (query.error(); as error) {
        <vx-notification-box type="error">
          {{ error.message }}
        </vx-notification-box>
      } @else if (query.isSuccess()) {
        <vx-card>
          <vx-card-content>
            @for (security of securities(); track security.id) {
              <div class="flex items-center gap-3">
                <security-avatar
                  [hasIcon]="security.hasIcon"
                  [name]="security.name"
                  [securityId]="security.id"
                  [ticker]="security.ticker"
                />
                <div class="flex min-w-0 grow flex-col">
                  <span class="flex items-center gap-2">
                    <span class="font-medium">{{ security.ticker }}</span>
                    <span class="truncate">{{ security.name }}</span>
                  </span>
                  <span class="text-muted-foreground text-xs">
                    {{ security.currency }}
                    @if (security.isin) {
                      · {{ security.isin }}
                    }
                    @if (security.exchangeOperatingMic) {
                      · {{ security.exchangeOperatingMic }}
                    }
                  </span>
                </div>
                <div class="flex shrink-0 flex-col items-end">
                  @if (security.latestPrice) {
                    <span class="font-medium">
                      {{
                        security.latestPrice
                          | translocoCurrency: 'symbol' : {} : security.currency
                      }}
                    </span>
                    @if (security.latestPriceDate; as date) {
                      <span class="text-muted-foreground text-xs">
                        {{ date | translocoDate: { dateStyle: 'medium' } }}
                      </span>
                    }
                  } @else {
                    <span
                      class="text-muted-foreground text-xs"
                      [attr.aria-label]="t('no-price')"
                      >–</span
                    >
                  }
                </div>
                @if (security.assetSubClass) {
                  <vx-tag>{{
                    t('asset-sub-classes.' + security.assetSubClass)
                  }}</vx-tag>
                } @else if (security.assetClass) {
                  <vx-tag>{{
                    t('asset-classes.' + security.assetClass)
                  }}</vx-tag>
                }

                @let watched = watchlist.watchedIds().has(security.id);
                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="
                    t(watched ? 'unwatch' : 'watch', {
                      ticker: security.ticker,
                    })
                  "
                  [attr.aria-pressed]="watched"
                  (click)="watchlist.toggle(security.id)"
                >
                  <vx-icon [class.text-primary]="watched">star</vx-icon>
                </button>
                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="
                    t('security-actions', { ticker: security.ticker })
                  "
                  [vxMenuTrigger]="securityMenu"
                >
                  <vx-icon>more_horiz</vx-icon>
                </button>
                <vx-menu #securityMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button value="edit" vxMenuItem (click)="onEdit(security)">
                      <vx-icon>edit</vx-icon>
                      <span>{{ t('edit-security') }}</span>
                    </button>
                    <button
                      value="price"
                      vxMenuItem
                      (click)="onUpdatePrice(security)"
                    >
                      <vx-icon>price_change</vx-icon>
                      <span>{{ t('update-price') }}</span>
                    </button>
                    <button
                      value="fundamentals"
                      vxMenuItem
                      (click)="onShowFundamentals(security)"
                    >
                      <vx-icon>query_stats</vx-icon>
                      <span>{{ t('fundamentals') }}</span>
                    </button>
                  </ng-template>
                </vx-menu>
              </div>

              @if (!$last) {
                <vx-divider />
              }
            } @empty {
              <vx-empty-state
                icon="candlestick_chart"
                [text]="t('no-securities-description')"
                [title]="t('no-securities')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('add-security') }}
                  </button>
                </div>
              </vx-empty-state>
            }
          </vx-card-content>
        </vx-card>
      } @else {
        <vx-card>
          <vx-card-content class="flex flex-col gap-3">
            @for (i of [1, 2, 3]; track i) {
              <vx-skeleton height="2.5rem" width="100%" />
            }
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
  providers: [WatchlistStore],
})
export class SecuritiesManagement {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(SecuritiesApiService);
  protected readonly watchlist = inject(WatchlistStore);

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
          price: security.latestPrice,
          priceDate: security.latestPriceDate,
        },
        width: '480px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(() => {
        this.reload();
        // positions are valued with the latest price
        this.queryClient.invalidateQueries({
          queryKey: INVESTMENTS_KEYS.all(),
        });
      });
  }

  onShowFundamentals(security: SecurityDto) {
    this.dialogService.open<void, SecurityFundamentalsDialogData>(
      SecurityFundamentalsDialog,
      { data: { security }, width: '640px', injector: this.injector }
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
