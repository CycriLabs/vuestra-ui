import {
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
} from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import { AccountDto, PositionDto, TradeDto } from '@eam-js/finances/api';
import {
  INVESTMENTS_KEYS,
  InvestmentsApiService,
} from '@eam-js/finances/data-access';
import {
  PortfolioSummary,
  PositionList,
  PositionTradeEvent,
  TradeList,
} from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import {
  SecurityPriceDialog,
  SecurityPriceDialogData,
} from '../../security-dialog';
import { TradeDialog, TradeDialogData } from '../../trade-dialog';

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
      <eamx-card class="mb-3">
        <eamx-card-header>
          <eamx-card-title>{{ t('portfolio') }}</eamx-card-title>
          <eamx-card-subtitle>{{ t('portfolio-subtitle') }}</eamx-card-subtitle>
          <button eamx-button variant="outline" (click)="openTrade()">
            <eamx-icon>add</eamx-icon>
            {{ t('add-trade') }}
          </button>
        </eamx-card-header>
        <eamx-card-content class="flex flex-col gap-5">
          @if (portfolioQuery.error(); as error) {
            <eamx-notification-box type="error">
              {{ error.message }}
            </eamx-notification-box>
          } @else if (portfolioQuery.data(); as portfolio) {
            <portfolio-summary [portfolio]="portfolio" />
            <position-list
              [currency]="portfolio.currency"
              [positions]="portfolio.positions"
              (trade)="onPositionTrade($event)"
              (updatePrice)="updatePrice($event)"
            />
          } @else {
            <div class="flex flex-col gap-2">
              <eamx-skeleton height="3rem" width="100%" />
              <eamx-skeleton height="2.5rem" width="100%" />
              <eamx-skeleton height="2.5rem" width="100%" />
            </div>
          }
        </eamx-card-content>
      </eamx-card>

      <eamx-card>
        <eamx-card-header>
          <eamx-card-title>{{ t('trades') }}</eamx-card-title>
          <eamx-card-subtitle>{{ t('trades-subtitle') }}</eamx-card-subtitle>
        </eamx-card-header>
        <eamx-card-content>
          @if (tradesQuery.error(); as error) {
            <eamx-notification-box type="error">
              {{ error.message }}
            </eamx-notification-box>
          } @else if (tradesQuery.isLoading()) {
            <div class="flex flex-col gap-2">
              <eamx-skeleton height="2.5rem" width="100%" />
              <eamx-skeleton height="2.5rem" width="100%" />
            </div>
          } @else {
            <trade-list [trades]="trades()" (delete)="remove($event)" />
          }
        </eamx-card-content>
      </eamx-card>
    </ng-container>
  `,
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

  readonly account = input.required<AccountDto>();
  /** Emits after trades or prices changed, as the balances change with them. */
  readonly changed = output<void>();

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
    this.changed.emit();
  }
}
