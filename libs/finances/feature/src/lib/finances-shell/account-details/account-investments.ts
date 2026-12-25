import {
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
} from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import { AccountDto, PositionDto, TradeDto } from '@vuestra/finances/api';
import {
  INVESTMENTS_KEYS,
  InvestmentsApiService,
  SECURITIES_KEYS,
} from '@vuestra/finances/data-access';
import {
  PortfolioSummary,
  PositionList,
  PositionTradeEvent,
  TradeList,
} from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import {
  SecurityFundamentalsDialog,
  SecurityFundamentalsDialogData,
  SecurityPriceDialog,
  SecurityPriceDialogData,
} from '../../security-dialog';
import { TradeDialog, TradeDialogData } from '../../trade-dialog';
import { WatchlistStore } from '../../watchlist.store';

/**
 * Portfolio and trades of an investment account: positions with their value
 * and gains, and the buys, sales and dividends.
 */
@Component({
  selector: 'account-investments',
  imports: [
    Button,
    CardImports,
    Icon,
    NotificationBox,
    SkeletonComponent,
    TranslocoDirective,
    PortfolioSummary,
    PositionList,
    TradeList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-investments'">
      <vx-card class="mb-3">
        <vx-card-header>
          <vx-card-title>{{ t('portfolio') }}</vx-card-title>
          <vx-card-subtitle>{{ t('portfolio-subtitle') }}</vx-card-subtitle>
          @if (canEdit()) {
            <button variant="outline" vx-button (click)="openTrade()">
              <vx-icon>add</vx-icon>
              {{ t('add-trade') }}
            </button>
          }
        </vx-card-header>
        <vx-card-content class="flex flex-col gap-5">
          @if (portfolioQuery.error(); as error) {
            <vx-notification-box type="error">
              {{ error.message }}
            </vx-notification-box>
          } @else if (portfolioQuery.data(); as portfolio) {
            <portfolio-summary [portfolio]="portfolio" />
            <position-list
              [currency]="portfolio.currency"
              [positions]="portfolio.positions"
              [readonly]="!canEdit()"
              [watchedIds]="watchlist.watchedIds()"
              (showFundamentals)="showFundamentals($event)"
              (toggleWatch)="watchlist.toggle($event.securityId)"
              (trade)="onPositionTrade($event)"
              (updatePrice)="updatePrice($event)"
            />
          } @else {
            <div class="flex flex-col gap-2">
              <vx-skeleton height="3rem" width="100%" />
              <vx-skeleton height="2.5rem" width="100%" />
              <vx-skeleton height="2.5rem" width="100%" />
            </div>
          }
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('trades') }}</vx-card-title>
          <vx-card-subtitle>{{ t('trades-subtitle') }}</vx-card-subtitle>
        </vx-card-header>
        <vx-card-content>
          @if (tradesQuery.error(); as error) {
            <vx-notification-box type="error">
              {{ error.message }}
            </vx-notification-box>
          } @else if (tradesQuery.isLoading()) {
            <div class="flex flex-col gap-2">
              <vx-skeleton height="2.5rem" width="100%" />
              <vx-skeleton height="2.5rem" width="100%" />
            </div>
          } @else {
            <trade-list
              [readonly]="!canEdit()"
              [trades]="trades()"
              (delete)="remove($event)"
            />
          }
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  providers: [WatchlistStore],
})
export class AccountInvestments {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(InvestmentsApiService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly watchlist = inject(WatchlistStore);

  readonly account = input.required<AccountDto>();
  /** Emits after trades or prices changed, as the balances change with them. */
  readonly changed = output<void>();

  /** Whether the user may change the data of the account. */
  protected readonly canEdit = computed(() =>
    includesPermission(this.account().myPermission, 'WRITE')
  );

  protected readonly portfolioQuery = injectQuery(() => ({
    queryKey: INVESTMENTS_KEYS.portfolio(this.account().id),
    queryFn: () => lastValueFrom(this.service.readPortfolio(this.account().id)),
  }));
  protected readonly tradesQuery = injectQuery(() => ({
    queryKey: INVESTMENTS_KEYS.trades(this.account().id),
    queryFn: () => lastValueFrom(this.service.readTrades(this.account().id)),
  }));
  protected readonly trades = computed(
    () => this.tradesQuery.data()?.data ?? []
  );

  private readonly deleteMutation = injectMutation(() => ({
    mutationFn: (trade: TradeDto) =>
      lastValueFrom(
        this.service.deleteTrade(
          this.account().id,
          trade.id,
          createPayload<unknown>({})
        )
      ),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: this.transloco.translate('finances.errors.delete-trade'),
        message: error.message,
      }),
  }));

  openTrade(data: Partial<TradeDialogData> = {}) {
    this.afterSave(
      this.dialogService.open<boolean, TradeDialogData>(TradeDialog, {
        data: {
          ...data,
          account: this.account(),
          positions: this.portfolioQuery.data()?.positions,
        },
        width: '640px',
        injector: this.injector,
      }).closed
    );
  }

  onPositionTrade({ position, type }: PositionTradeEvent) {
    this.openTrade({
      type,
      security: {
        id: position.securityId,
        ticker: position.ticker,
        name: position.name,
        currency: position.priceCurrency,
      },
    });
  }

  updatePrice(position: PositionDto) {
    this.afterSave(
      this.dialogService.open<boolean, SecurityPriceDialogData>(
        SecurityPriceDialog,
        {
          data: {
            securityId: position.securityId,
            ticker: position.ticker,
            currency: position.priceCurrency,
            price: position.price,
          },
          width: '480px',
          injector: this.injector,
        }
      ).closed
    );
  }

  showFundamentals(position: PositionDto) {
    this.dialogService.open<void, SecurityFundamentalsDialogData>(
      SecurityFundamentalsDialog,
      {
        data: {
          security: {
            id: position.securityId,
            ticker: position.ticker,
            name: position.name,
          },
        },
        width: '640px',
        injector: this.injector,
      }
    );
  }

  remove(trade: TradeDto) {
    this.confirmationService
      .open({
        title: 'finances.sec-investments.delete-trade-title',
        message: 'finances.sec-investments.delete-trade-message',
        params: {
          name: trade.name ?? trade.ticker,
          date: this.localeService.localizeDate(trade.date, undefined, {
            dateStyle: 'medium',
          }),
        },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(trade));
  }

  private afterSave(closed: Observable<boolean | undefined>) {
    closed.pipe(truthy()).subscribe(() => this.reload());
  }

  private reload() {
    this.queryClient.invalidateQueries({
      queryKey: INVESTMENTS_KEYS.all(),
    });
    // prices and securities created with a trade show in the securities overview
    this.queryClient.invalidateQueries({ queryKey: SECURITIES_KEYS.all() });
    this.changed.emit();
  }
}
