import { Component, computed, inject, Injector, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { NotificationBox } from '@eam-js/components/notification';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
  textColumn,
} from '@eam-js/components/table';
import { Tag } from '@eam-js/components/tag';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import { ExchangeRateDto, ExchangeRateSyncDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  ExchangeRateDialog,
  ExchangeRateDialogData,
  parseRateDate,
  SyncExchangeRatesDialog,
  SyncExchangeRatesDialogData,
} from '../../exchange-rate-dialog';
import { ExchangeRateFilterBar } from './exchange-rate-filter-bar';
import { ExchangeRateSyncPanel } from './exchange-rate-sync-panel';
import { ExchangeRatesStore } from './exchange-rates.store';

const I18N = 'finances.sec-exchange-rates';

/** Digits a rate is shown with: at least four, at most the stored ten. */
const RATE_FORMAT: Intl.NumberFormatOptions = {
  minimumFractionDigits: 4,
  maximumFractionDigits: 10,
};

@Component({
  selector: 'exchange-rates-management',
  imports: [
    Button,
    CardImports,
    CellDef,
    DataTable,
    ExchangeRateFilterBar,
    ExchangeRateSyncPanel,
    HeadingActionsPortalComponent,
    Icon,
    MenuImports,
    NotificationBox,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-exchange-rates'">
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('add-rate') }}
        </button>
        <button
          vx-button
          [attr.aria-label]="t('refresh')"
          [disabled]="store.rates.isFetching()"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </vx-heading-actions-portal>

      <div class="flex flex-col gap-4">
        <exchange-rate-sync-panel
          [error]="syncError()"
          [loading]="store.sync.isPending()"
          [starting]="syncDialogOpen()"
          [sync]="store.sync.data()"
          (synchronize)="onSynchronize()"
        />

        <vx-card class="gap-4" role="region" [attr.aria-label]="t('rates')">
          <vx-card-content>
            <exchange-rate-filter-bar
              [filter]="store.filterForm"
              [filtered]="store.filtered()"
              (resetFilter)="store.resetFilter()"
            />
          </vx-card-content>

          @if (ratesError(); as error) {
            <vx-card-content>
              <vx-notification-box type="error">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="grow">
                    {{ t('errors.load', { error }) }}
                  </span>
                  <button
                    size="sm"
                    variant="outline"
                    vx-button
                    (click)="store.reload()"
                  >
                    {{ t('retry') }}
                  </button>
                </div>
              </vx-notification-box>
            </vx-card-content>
          } @else {
            <vx-data-table
              [columns]="columns"
              [data]="store.entities()"
              [emptyLabel]="
                store.filtered() ? I18N + '.no-matches' : I18N + '.no-rates'
              "
              [loading]="store.rates.isFetching()"
              [loadingLabel]="I18N + '.loading'"
              [pageIndex]="store.state().pageIndex"
              [pageSize]="store.state().pageSize"
              [rowId]="rowId"
              [sort]="store.state().sort"
              [totalItems]="store.totalItems()"
              (stateChange)="store.setState($event)"
            >
              <ng-template let-rate vxCellDef="date">
                {{ date(rate) }}
              </ng-template>

              <ng-template let-rate vxCellDef="rate">
                <span class="font-medium whitespace-nowrap tabular-nums">
                  {{ describe(rate) }}
                </span>
              </ng-template>

              <ng-template let-rate vxCellDef="source">
                <vx-tag
                  [prependIcon]="rate.source === 'MANUAL' ? 'edit' : 'sync'"
                  [variant]="rate.source === 'MANUAL' ? 'primary' : 'default'"
                >
                  {{ t('sources.' + rate.source) }}
                </vx-tag>
              </ng-template>

              <ng-template let-rate vxCellDef="actions">
                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="
                    t('rate-actions', {
                      rate: describe(rate),
                      date: date(rate),
                    })
                  "
                  [vxMenuTrigger]="rateMenu"
                >
                  <vx-icon>more_horiz</vx-icon>
                </button>
                <vx-menu #rateMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button value="edit" vxMenuItem (click)="onEdit(rate)">
                      <vx-icon>edit</vx-icon>
                      <span>{{ t('edit-rate') }}</span>
                    </button>
                    <button value="delete" vxMenuItem (click)="onDelete(rate)">
                      <vx-icon>delete</vx-icon>
                      <span>{{ t('delete-rate') }}</span>
                    </button>
                  </ng-template>
                </vx-menu>
              </ng-template>
            </vx-data-table>
          }
        </vx-card>
      </div>
    </ng-container>
  `,
  providers: [ExchangeRatesStore],
})
export class ExchangeRatesManagement {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);
  protected readonly store = inject(ExchangeRatesStore);

  protected readonly I18N = I18N;
  protected readonly syncDialogOpen = signal(false);

  protected readonly columns: TableColumn<ExchangeRateDto>[] = [
    textColumn<ExchangeRateDto, 'fromCurrency'>(
      'fromCurrency',
      `${I18N}.from-currency`
    ),
    textColumn<ExchangeRateDto, 'toCurrency'>(
      'toCurrency',
      `${I18N}.to-currency`
    ),
    templateColumn<ExchangeRateDto>('date', `${I18N}.effective-date`, {
      sortable: true,
    }),
    templateColumn<ExchangeRateDto>('rate', `${I18N}.rate`, {
      sortable: true,
    }),
    templateColumn<ExchangeRateDto>('source', `${I18N}.source`, {
      sortable: true,
    }),
    templateColumn<ExchangeRateDto>('actions', `${I18N}.actions`, {
      align: 'end',
      width: '4rem',
    }),
  ];

  protected readonly ratesError = computed(() => {
    const error = this.store.rates.error();
    return error ? this.store.errorMessage(error) : null;
  });
  protected readonly syncError = computed(() => {
    const error = this.store.sync.error();
    return error ? this.store.errorMessage(error) : null;
  });

  protected readonly rowId = (rate: ExchangeRateDto) => rate.id;

  /** E.g. "1 EUR = 1.0850 USD". */
  protected describe(rate: ExchangeRateDto): string {
    return this.transloco.translate(`${I18N}.rate-preview`, {
      from: rate.fromCurrency,
      to: rate.toCurrency,
      rate: this.localeService.localizeNumber(
        rate.rate,
        'decimal',
        undefined,
        RATE_FORMAT
      ),
    });
  }

  protected date(rate: ExchangeRateDto): string {
    return this.localeService.localizeDate(
      parseRateDate(rate.date),
      undefined,
      {
        dateStyle: 'medium',
      }
    );
  }

  onCreate() {
    this.openRateDialog({ baseCurrency: this.store.sync.data()?.baseCurrency });
  }

  onEdit(entity: ExchangeRateDto) {
    this.openRateDialog({ entity });
  }

  onDelete(rate: ExchangeRateDto) {
    this.confirmationService
      .open({
        title: `${I18N}.delete-title`,
        message:
          rate.source === 'SYNCHRONIZED'
            ? `${I18N}.delete-synchronized-message`
            : `${I18N}.delete-message`,
        params: { rate: this.describe(rate), date: this.date(rate) },
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate(rate));
  }

  onSynchronize() {
    if (this.syncDialogOpen() || this.store.syncRunning()) {
      return;
    }
    this.syncDialogOpen.set(true);
    this.dialogService
      .open<ExchangeRateSyncDto | null, SyncExchangeRatesDialogData>(
        SyncExchangeRatesDialog,
        {
          data: { sync: this.store.sync.data() },
          width: '560px',
          injector: this.injector,
        }
      )
      .closed.subscribe(run => {
        this.syncDialogOpen.set(false);
        if (run) {
          this.store.syncStarted(run);
        }
        // a run may have been started elsewhere in the meantime
        this.store.reloadSync();
      });
  }

  private openRateDialog(data: ExchangeRateDialogData) {
    this.dialogService
      .open<ExchangeRateDto | null, ExchangeRateDialogData>(
        ExchangeRateDialog,
        {
          data,
          width: '560px',
          injector: this.injector,
        }
      )
      .closed.pipe(truthy())
      .subscribe(() => this.store.ratesChanged());
  }
}
