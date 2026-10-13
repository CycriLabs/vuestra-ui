import { Component, computed, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  readonly,
  required,
  validate,
} from '@angular/forms/signals';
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
import { Select } from '@eam-js/components/select';
import { ToastService } from '@eam-js/components/toast';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  AssetClasses,
  AssetSubClasses,
  SecurityDto,
} from '@eam-js/finances/api';
import { SecuritiesApiService } from '@eam-js/finances/data-access';
import { CurrencySelect } from '@eam-js/finances/ui';
import { SecurityDialogData, toSecurityModel } from './security-model';
import { SecurityLookup } from './security-lookup';
import { saveSecurity } from './security-save';

/**
 * Creates or edits a security, e.g. a stock or an ETF. Ticker, currency and
 * exchange identify the security and cannot be changed later. A new security
 * can be given its current price, e.g. the one of the looked up instrument.
 * Closes with the saved security.
 */
@Component({
  selector: 'security-dialog',
  imports: [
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
    SecurityLookup,
    Select,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-investments'"
      [formRoot]="form"
    >
      <div icon="candlestick_chart" vx-dialog-title>
        {{ t(entity ? 'edit-security' : 'create-security') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          @if (!entity) {
            <security-lookup [(security)]="model" />
          }

          <div class="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="security-ticker" vxLabel>{{ t('ticker') }}</label>
              <input
                id="security-ticker"
                type="text"
                vxInput
                [formField]="form.ticker"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-name" vxLabel>{{ t('name') }}</label>
              <input
                id="security-name"
                type="text"
                vxInput
                [formField]="form.name"
              />
            </vx-form-field>
          </div>

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="security-currency" vxLabel>
                {{ t('currency') }}
              </label>
              <currency-select
                id="security-currency"
                [formField]="form.currency"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-isin" vxLabel>ISIN</label>
              <input
                id="security-isin"
                type="text"
                vxInput
                [formField]="form.isin"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-country" vxLabel>
                {{ t('country') }}
              </label>
              <input
                id="security-country"
                placeholder="DE"
                type="text"
                vxInput
                [formField]="form.countryCode"
              />
            </vx-form-field>
          </div>

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="security-asset-class" vxLabel>
                {{ t('asset-class') }}
              </label>
              <vx-select
                bindLabel="name"
                bindValue="id"
                id="security-asset-class"
                [formField]="form.assetClass"
                [items]="assetClasses()"
                [searchable]="false"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-asset-sub-class" vxLabel>
                {{ t('asset-sub-class') }}
              </label>
              <vx-select
                bindLabel="name"
                bindValue="id"
                id="security-asset-sub-class"
                [formField]="form.assetSubClass"
                [items]="assetSubClasses()"
                [searchable]="false"
              />
            </vx-form-field>
            <vx-form-field>
              <label for="security-mic" vxLabel>{{ t('exchange') }}</label>
              <input
                id="security-mic"
                placeholder="XETR"
                type="text"
                vxInput
                [formField]="form.exchangeOperatingMic"
              />
            </vx-form-field>
          </div>
          @if (entity) {
            <span class="vx-text-muted-xs">{{ t('identity-hint') }}</span>
          } @else {
            <div class="grid grid-cols-3 gap-x-3 gap-y-2">
              <vx-form-field>
                <label for="security-price" vxLabel>
                  {{ t('current-price') }} ({{ model().currency }})
                </label>
                <input
                  id="security-price"
                  step="any"
                  type="number"
                  vxInput
                  [formField]="form.price"
                />
              </vx-form-field>
            </div>
            <span class="vx-text-muted-xs">{{ t('current-price-hint') }}</span>
          }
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
export class SecurityDialog {
  private readonly service = inject(SecuritiesApiService);
  private readonly transloco = inject(TranslocoService);
  private readonly toast = inject(ToastService);
  protected readonly dialogRef =
    inject<DialogRef<SecurityDto | null>>(DialogRef);
  private readonly data = inject<SecurityDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly entity = this.data?.entity;
  readonly error = signal('');

  protected readonly model = signal(toSecurityModel(this.data));

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.ticker);
      required(schemaPath.name);
      required(schemaPath.currency);
      pattern(schemaPath.countryCode, /^([A-Za-z]{2})?$/);
      maxLength(schemaPath.countryCode, 2);
      // optional, but positive if given
      validate(schemaPath.price, ({ value }) =>
        value() !== null && !(Number(value()) > 0)
          ? {
              kind: 'positive',
              message: this.transloco.translate(
                'finances.sec-investments.positive'
              ),
            }
          : undefined
      );
      if (this.entity) {
        readonly(schemaPath.ticker);
        readonly(schemaPath.currency);
        readonly(schemaPath.exchangeOperatingMic);
      }
    },
    {
      submission: {
        action: async f => {
          try {
            const { security, priceError } = await saveSecurity(
              this.service,
              f().value(),
              this.entity
            );
            if (priceError) {
              // the security exists now; saving again would duplicate it
              this.toast.error({
                message: 'finances.sec-investments.price-not-saved',
                params: { error: priceError },
              });
            }
            this.dialogRef.close(security);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly assetClasses = computed(() =>
    AssetClasses.map(id => ({
      id,
      name: this.transloco.translate(
        `finances.sec-investments.asset-classes.${id}`
      ),
    }))
  );
  protected readonly assetSubClasses = computed(() =>
    AssetSubClasses.map(id => ({
      id,
      name: this.transloco.translate(
        `finances.sec-investments.asset-sub-classes.${id}`
      ),
    }))
  );
}
