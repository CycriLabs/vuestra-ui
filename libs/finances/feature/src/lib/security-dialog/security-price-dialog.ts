import { DatePicker } from '@vuestra/components/date-picker';
import { Component, inject, signal } from '@angular/core';
import {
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
import { ApiErrorBox } from '@vuestra/components/notification';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@vuestra/core/l10n';
import { format } from '@vuestra/core/time';
import { SecuritiesApiService } from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { PRICE_DATE_FORMAT } from './security-model';

export interface SecurityPriceDialogData {
  securityId: string;
  ticker: string;
  currency: string;
  /** The current price, used as default. */
  price?: number;
  /** The day of the current price, e.g. '2026-10-05'. */
  priceDate?: string;
}

/**
 * Records the price of a security on a day; the portfolio values its
 * positions with the latest known price.
 */
@Component({
  selector: 'security-price-dialog',
  imports: [
    DatePicker,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-investments'"
      [formRoot]="form"
    >
      <div icon="price_change" vx-dialog-title>
        {{ t('price-title', { ticker: data.ticker }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }
          <span class="text-muted-foreground text-xs">
            @if (!data.price) {
              {{ t('no-price') }}
            } @else if (data.priceDate) {
              {{
                t('current-price-on', {
                  price:
                    data.price
                    | translocoCurrency: 'symbol' : {} : data.currency,
                  date: data.priceDate | translocoDate: { dateStyle: 'medium' },
                })
              }}
            } @else {
              {{
                t('current-price-value', {
                  price:
                    data.price
                    | translocoCurrency: 'symbol' : {} : data.currency,
                })
              }}
            }
          </span>
          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="security-price" vxLabel>
                {{ t('price') }} ({{ data.currency }})
              </label>
              <input
                id="security-price"
                step="any"
                type="number"
                vxInput
                [formField]="form.price"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-price-date" vxLabel>
                {{ t('date') }}
              </label>
              <vx-date-picker
                id="security-price-date"
                [formField]="form.date"
              />
            </vx-form-field>
          </div>
          <span class="text-muted-foreground text-xs">{{
            t('price-hint')
          }}</span>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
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
export class SecurityPriceDialog {
  private readonly service = inject(SecuritiesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<SecurityPriceDialogData>(DIALOG_DATA);

  readonly error = signal<ApiError | null>(null);

  protected readonly model = signal({
    date: new Date(),
    price: this.data.price ?? 0,
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.date);
      validate(schemaPath.price, ({ value }) =>
        !(value() > 0)
          ? {
              kind: 'positive',
              message: this.transloco.translate(
                'finances.sec-investments.positive'
              ),
            }
          : undefined
      );
    },
    {
      submission: {
        action: async f => {
          const { date, price } = f().value();
          try {
            await lastValueFrom(
              this.service.setPrice(
                this.data.securityId,
                createPayload({ date: format(date, PRICE_DATE_FORMAT), price })
              )
            );
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set(err as ApiError);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
