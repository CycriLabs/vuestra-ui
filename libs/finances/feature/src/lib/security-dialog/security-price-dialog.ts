import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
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
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { format } from '@eam-js/core/time';
import { SecuritiesApiService } from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';

export interface SecurityPriceDialogData {
  securityId: string;
  ticker: string;
  currency: string;
  /** The current price, used as default. */
  price?: number;
}

const DATE_FORMAT = 'yyyy-MM-dd';

/**
 * Records the price of a security on a day; the portfolio values its
 * positions with the latest known price.
 */
@Component({
  selector: 'security-price-dialog',
  imports: [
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
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-investments'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="price_change">
        {{ t('price-title', { ticker: data.ticker }) }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }
          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="security-price">
                {{ t('price') }} ({{ data.currency }})
              </label>
              <input
                eamxInput
                id="security-price"
                step="any"
                type="number"
                [formField]="form.price"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-price-date">
                {{ t('date') }}
              </label>
              <input
                eamxInput
                id="security-price-date"
                [formField]="form.date"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </eamx-form-field>
          </div>
          <span class="eamx-text-muted-xs">{{ t('price-hint') }}</span>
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
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class SecurityPriceDialog {
  private readonly service = inject(SecuritiesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<SecurityPriceDialogData>(DIALOG_DATA);

  readonly error = signal('');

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
                createPayload({ date: format(date, DATE_FORMAT), price })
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
}
