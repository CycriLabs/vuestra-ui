import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  AccountDto,
  PositionDto,
  TradeType,
  TradeTypes,
} from '@eam-js/finances/api';
import { InvestmentsApiService } from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';
import {
  SecurityRef,
  toCreateTrade,
  toTradeModel,
  tradeAmount,
  tradeSchema,
} from './trade-model';
import { TradeSecurityField } from './trade-security-field';

export interface TradeDialogData {
  account: AccountDto;
  type?: TradeType;
  security?: SecurityRef | null;
  /** Open positions, to prefill dividends and validate sales. */
  positions?: PositionDto[];
}

/**
 * Records a buy, sale or dividend of a security in an investment account. The
 * cash of the account pays for buys and receives proceeds and dividends.
 */
@Component({
  selector: 'trade-dialog',
  imports: [
    TranslocoCurrencyPipe,
    MatDatepickerModule,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    RadioButton,
    RadioGroup,
    Textarea,
    TranslocoDirective,
    TradeSecurityField,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-investments'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="candlestick_chart">
        {{ t('trade-title', { name: data.account.name }) }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <span class="sr-only" id="trade-type">{{ t('type') }}</span>
          <eamx-radio-group
            ariaLabelledby="trade-type"
            orientation="horizontal"
            [formField]="form.type"
          >
            @for (type of types; track type) {
              <eamx-radio-button [value]="type">
                {{ t('types.' + type) }}
              </eamx-radio-button>
            }
          </eamx-radio-group>

          <trade-security-field
            [currency]="data.account.currency"
            [field]="form.security"
            [held]="held()"
          />

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="trade-qty">
                {{ t(isDividend() ? 'held-quantity' : 'quantity') }}
              </label>
              <input
                eamxInput
                id="trade-qty"
                step="any"
                type="number"
                [formField]="form.qty"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="trade-price">
                {{ t(isDividend() ? 'dividend-per-unit' : 'price') }}
                @if (currency(); as currency) {
                  ({{ currency }})
                }
              </label>
              <input
                eamxInput
                id="trade-price"
                step="any"
                type="number"
                [formField]="form.price"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="trade-date">{{ t('date') }}</label>
              <input
                eamxInput
                id="trade-date"
                [formField]="form.date"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </eamx-form-field>
          </div>

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="trade-fee">
                {{ t('fee') }} ({{ data.account.currency }})
              </label>
              <input
                eamxInput
                id="trade-fee"
                step=".01"
                type="number"
                [formField]="form.fee"
              />
            </eamx-form-field>
            <eamx-form-field class="col-span-2">
              <label eamxLabel for="trade-notes">{{ t('notes') }}</label>
              <textarea
                eamxTextarea
                id="trade-notes"
                rows="1"
                [formField]="form.notes"
              ></textarea>
            </eamx-form-field>
          </div>

          @let cash = amount();
          @if (cash !== null) {
            <div
              class="eamx-text-sm flex items-center justify-between rounded-md border px-4 py-3"
            >
              <span class="text-on-muted">{{ t('cash-effect') }}</span>
              <span
                class="font-medium tabular-nums"
                [class.text-error]="cash < 0"
                [class.text-success]="cash > 0"
              >
                {{
                  cash
                    | translocoCurrency: 'symbol' : {} : data.account.currency
                }}
              </span>
            </div>
          } @else if (currency()) {
            <span class="eamx-text-muted-xs">
              {{
                t('converted-hint', {
                  from: currency(),
                  to: data.account.currency,
                })
              }}
            </span>
          }
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <eamx-icon>save</eamx-icon>
          {{ t('save-trade') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class TradeDialog {
  private readonly service = inject(InvestmentsApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<TradeDialogData>(DIALOG_DATA);

  protected readonly types = TradeTypes;
  readonly error = signal('');

  protected readonly model = signal(
    toTradeModel(
      this.data.type,
      this.data.security ?? null,
      this.data.type === 'DIVIDEND'
        ? this.position(this.data.security?.id)?.qty
        : undefined,
      this.data.type === 'DIVIDEND'
        ? undefined
        : this.position(this.data.security?.id)?.price
    )
  );

  protected readonly form = form(
    this.model,
    tradeSchema(
      id => this.position(id)?.qty ?? (this.data.positions ? 0 : undefined),
      {
        positive: () =>
          this.transloco.translate('finances.sec-investments.positive'),
        exceedsHeld: () =>
          this.transloco.translate('finances.sec-investments.exceeds-held'),
      }
    ),
    {
      submission: {
        action: async f => {
          const model = f().value();
          if (!model.security) {
            return;
          }
          try {
            await lastValueFrom(
              this.service.createTrade(
                this.data.account.id,
                createPayload(toCreateTrade(model, model.security))
              )
            );
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly isDividend = computed(
    () => this.model().type === 'DIVIDEND'
  );
  protected readonly currency = computed(() => this.model().security?.currency);
  /** Quantity held of the selected security, if positions are known. */
  protected readonly held = computed(() => {
    const security = this.model().security;
    return security && this.data.positions
      ? (this.position(security.id)?.qty ?? 0)
      : undefined;
  });
  /** Cash effect; only known without currency conversion. */
  protected readonly amount = computed(() => {
    const model = this.model();
    return model.security?.currency === this.data.account.currency
      ? tradeAmount(model)
      : null;
  });

  private position(securityId?: string): PositionDto | undefined {
    return securityId
      ? this.data.positions?.find(p => p.securityId === securityId)
      : undefined;
  }
}
