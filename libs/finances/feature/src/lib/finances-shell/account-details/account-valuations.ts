import { Component, computed, inject, input, output } from '@angular/core';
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
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  AccountDto,
  AccountTypeTraits,
  ValuationDto,
} from '@vuestra/finances/api';
import {
  VALUATIONS_KEYS,
  ValuationsApiService,
} from '@vuestra/finances/data-access';
import { ValuationList } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { filter, lastValueFrom, Observable } from 'rxjs';
import {
  ReconcileAccountDialog,
  ReconcileAccountDialogData,
  ValuationDialog,
  ValuationDialogData,
} from '../../valuation-dialog';
import { injectAccountValuations } from './account-valuations.query';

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
    <vx-card *transloco="let t; prefix: 'finances.sec-valuations'">
      <vx-card-header>
        <vx-card-title>{{ t('title') }}</vx-card-title>
        <vx-card-subtitle>
          {{ t(cash() ? 'subtitle-cash' : 'subtitle') }}
        </vx-card-subtitle>
        @if (canEdit()) {
          @if (cash()) {
            <button variant="outline" vx-button (click)="reconcile()">
              <vx-icon>fact_check</vx-icon>
              {{ t('reconcile') }}
            </button>
          } @else {
            <button variant="outline" vx-button (click)="openValuation(null)">
              <vx-icon>sell</vx-icon>
              {{ t('update-value') }}
            </button>
          }
        }
      </vx-card-header>
      <vx-card-content>
        @if (query.error(); as error) {
          <vx-notification-box type="error">
            {{ error.message }}
          </vx-notification-box>
        } @else if (query.isLoading()) {
          <div class="flex flex-col gap-2">
            <vx-skeleton height="2.5rem" width="100%" />
            <vx-skeleton height="2.5rem" width="100%" />
          </div>
        } @else {
          <valuation-list
            [readonly]="!canEdit()"
            [valuations]="valuations()"
            (delete)="remove($event)"
            (edit)="openValuation($event)"
          />
        }
      </vx-card-content>
    </vx-card>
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

  /** Whether the user may change the data of the account. */
  protected readonly canEdit = computed(() =>
    includesPermission(this.account().myPermission, 'WRITE')
  );

  protected readonly query = injectAccountValuations(() => this.account());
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
