import { Component, computed, inject, input, output } from '@angular/core';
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
import {
  AccountDto,
  AccountTypeTraits,
  ValuationDto,
} from '@eam-js/finances/api';
import {
  VALUATIONS_KEYS,
  ValuationsApiService,
} from '@eam-js/finances/data-access';
import { ValuationList } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { filter, lastValueFrom, Observable } from 'rxjs';
import {
  ReconcileAccountDialog,
  ReconcileAccountDialogData,
  ValuationDialog,
  ValuationDialogData,
} from '../../valuation-dialog';

/**
 * Valuations of an account. Cash accounts are reconciled against a
 * statement, all others get their current value recorded.
 */
@Component({
  selector: 'account-valuations',
  imports: [
    Button,
    CardImports,
    Icon,
    NotificationBox,
    SkeletonComponent,
    TranslocoDirective,
    ValuationList,
  ],
  template: `
    <eamx-card *transloco="let t; prefix: 'finances.sec-valuations'">
      <eamx-card-header>
        <eamx-card-title>{{ t('title') }}</eamx-card-title>
        <eamx-card-subtitle>
          {{ t(cash() ? 'subtitle-cash' : 'subtitle') }}
        </eamx-card-subtitle>
        @if (cash()) {
          <button eamx-button variant="outline" (click)="reconcile()">
            <eamx-icon>fact_check</eamx-icon>
            {{ t('reconcile') }}
          </button>
        } @else {
          <button eamx-button variant="outline" (click)="openValuation(null)">
            <eamx-icon>sell</eamx-icon>
            {{ t('update-value') }}
          </button>
        }
      </eamx-card-header>
      <eamx-card-content>
        @if (query.error(); as error) {
          <eamx-notification-box type="error">
            {{ error.message }}
          </eamx-notification-box>
        } @else if (query.isLoading()) {
          <div class="flex flex-col gap-2">
            <eamx-skeleton height="2.5rem" width="100%" />
            <eamx-skeleton height="2.5rem" width="100%" />
          </div>
        } @else {
          <valuation-list
            [valuations]="valuations()"
            (delete)="remove($event)"
            (edit)="openValuation($event)"
          />
        }
      </eamx-card-content>
    </eamx-card>
  `,
})
export class AccountValuations {
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(ValuationsApiService);
  private readonly localeService = inject(TranslocoLocaleService);

  readonly account = input.required<AccountDto>();
  /** Emits after a valuation changed, as the balances change with it. */
  readonly changed = output<void>();

  protected readonly cash = computed(
    () => AccountTypeTraits[this.account().type].balanceType === 'CASH'
  );

  protected readonly query = injectQuery(() => ({
    queryKey: VALUATIONS_KEYS.account(this.account().id),
    queryFn: () => lastValueFrom(this.service.read(this.account().id)),
  }));
  protected readonly valuations = computed(() => this.query.data()?.data ?? []);

  private readonly deleteMutation = injectMutation(() => ({
    mutationFn: (valuation: ValuationDto) =>
      lastValueFrom(
        this.service.delete(
          valuation.accountId,
          valuation.id,
          createPayload<unknown>({})
        )
      ),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: this.transloco.translate('finances.errors.delete-valuation'),
        message: error.message,
      }),
  }));

  openValuation(entity: ValuationDto | null) {
    this.afterSave(
      this.dialogService.open<boolean, ValuationDialogData>(ValuationDialog, {
        data: { account: this.account(), entity },
        width: '560px',
      }).closed
    );
  }

  reconcile() {
    this.afterSave(
      this.dialogService.open<boolean, ReconcileAccountDialogData>(
        ReconcileAccountDialog,
        { data: { account: this.account() }, width: '560px' }
      ).closed
    );
  }

  remove(valuation: ValuationDto) {
    this.confirmationService
      .open({
        title: 'finances.sec-valuations.delete-title',
        message: 'finances.sec-valuations.delete-message',
        params: {
          date: this.localeService.localizeDate(valuation.date, undefined, {
            dateStyle: 'medium',
          }),
        },
      })
      .pipe(filter(Boolean))
      .subscribe(() => this.deleteMutation.mutate(valuation));
  }

  private afterSave(closed: Observable<boolean | undefined>) {
    closed.pipe(truthy()).subscribe(() => this.reload());
  }

  private reload() {
    this.queryClient.invalidateQueries({
      queryKey: VALUATIONS_KEYS.account(this.account().id),
    });
    this.changed.emit();
  }
}
