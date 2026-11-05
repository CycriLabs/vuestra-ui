import { DatePicker } from '@vuestra/components/date-picker';
import { Component, computed, inject, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { ExchangeRateDto } from '@vuestra/finances/api';
import { ExchangeRatesApiService } from '@vuestra/finances/data-access';
import { CurrencySelect } from '@vuestra/finances/ui';
import { lastValueFrom } from 'rxjs';
import {
  ExchangeRateDialogData,
  ExchangeRateModel,
  normalizeRate,
  rateError,
  toExchangeRateModel,
  toServerErrors,
  toSetExchangeRate,
} from './exchange-rate-model';

const I18N = 'finances.sec-exchange-rates';

/**
 * Creates a rate or changes the value of one. A rate is identified by its
 * currency pair and date, so editing keeps them; saving a rate of an existing
 * pair and date replaces that rate.
 */
@Component({
  selector: 'exchange-rate-dialog',
  imports: [
    DatePicker,
    FormField,
    FormRoot,
    Button,
    CurrencySelect,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-exchange-rates'"
      [formRoot]="form"
    >
      <div icon="currency_exchange" vx-dialog-title>
        {{ t(entity ? 'edit-rate' : 'add-rate') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }
          @if (entity?.source === 'SYNCHRONIZED') {
            <vx-notification-box type="info">
              {{ t('edit-synchronized-hint') }}
            </vx-notification-box>
          }

          <div class="grid gap-x-3 gap-y-2 sm:grid-cols-2">
            <vx-form-field>
              <label for="exchange-rate-from" vxLabel>
                {{ t('from-currency') }}
              </label>
              <currency-select
                id="exchange-rate-from"
                [ariaLabel]="t('from-currency')"
                [formField]="form.fromCurrency"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="exchange-rate-to" vxLabel>
                {{ t('to-currency') }}
              </label>
              <currency-select
                id="exchange-rate-to"
                [ariaLabel]="t('to-currency')"
                [formField]="form.toCurrency"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="exchange-rate-date" vxLabel>
                {{ t('effective-date') }}
              </label>
              <vx-date-picker id="exchange-rate-date" [formField]="form.date" />
            </vx-form-field>
            <vx-form-field>
              <label for="exchange-rate-rate" vxLabel>
                {{ t('rate') }}
                @if (model().toCurrency) {
                  ({{ model().toCurrency }})
                }
              </label>
              <input
                autocomplete="off"
                id="exchange-rate-rate"
                inputmode="decimal"
                placeholder="1.0850"
                type="text"
                vxInput
                [formField]="form.rate"
              />
            </vx-form-field>
          </div>

          <p
            aria-live="polite"
            class="bg-muted rounded-lg px-3 py-2 text-center font-medium"
            id="exchange-rate-preview"
          >
            {{ preview() }}
          </p>
          <span class="text-muted-foreground text-xs">
            {{ t('direction-hint') }}
            @if (entity) {
              {{ t('identity-hint') }}
            } @else {
              {{ t('replace-hint') }}
            }
          </span>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>save</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class ExchangeRateDialog {
  private readonly service = inject(ExchangeRatesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<ExchangeRateDto | null>>(DialogRef);
  private readonly data = inject<ExchangeRateDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly entity = this.data?.entity;

  readonly error = signal('');

  protected readonly model = signal(toExchangeRateModel(this.data));

  /** The rate as it reads, e.g. "1 EUR = 1.0850 USD". */
  protected readonly preview = computed(() => {
    const { fromCurrency, toCurrency, rate } = this.model();
    const valid = !!fromCurrency && !!toCurrency && !rateError(rate);
    return this.transloco.translate(`${I18N}.rate-preview`, {
      from: fromCurrency || '…',
      to: toCurrency || '…',
      rate: valid ? normalizeRate(rate) : '?',
    });
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      const identity = () => !!this.entity;
      disabled(schemaPath.fromCurrency, identity);
      disabled(schemaPath.toCurrency, identity);
      disabled(schemaPath.date, identity);
      required(schemaPath.fromCurrency);
      required(schemaPath.toCurrency);
      required(schemaPath.date);
      required(schemaPath.rate);
      validate(schemaPath.toCurrency, ({ value, valueOf }) =>
        value() && value() === valueOf(schemaPath.fromCurrency)
          ? {
              kind: 'same-currency',
              message: this.message('same-currency'),
            }
          : undefined
      );
      validate(schemaPath.rate, ({ value }) => {
        const kind = value().trim() ? rateError(value()) : null;
        return kind
          ? { kind, message: this.message(`rate-errors.${kind}`) }
          : undefined;
      });
    },
    {
      submission: {
        action: async f => {
          this.error.set('');
          try {
            const rate = await lastValueFrom(
              this.service.set(createPayload(toSetExchangeRate(f().value())))
            );
            this.dialogRef.close(rate);
            return undefined;
          } catch (err: unknown) {
            const errors = toServerErrors(
              err as ApiError,
              this.message('errors.unreachable')
            );
            this.error.set(
              errors
                .filter(error => !error.field)
                .map(error => error.message)
                .join(' ')
            );
            return errors
              .filter(error => error.field)
              .map(error => ({
                kind: 'server',
                message: error.message,
                fieldTree: f[error.field as keyof ExchangeRateModel],
              }));
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  private message(key: string): string {
    return this.transloco.translate(`${I18N}.${key}`);
  }
}
