import { Component, computed, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  readonly,
  required,
} from '@angular/forms/signals';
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
import { Select } from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  AssetClasses,
  AssetSubClasses,
  SecurityDto,
} from '@eam-js/finances/api';
import { SecuritiesApiService } from '@eam-js/finances/data-access';
import { CurrencySelect } from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';
import {
  orNull,
  SecurityDialogData,
  SecurityModel,
  toSecurityModel,
} from './security-model';
import { SecurityLookup } from './security-lookup';

/**
 * Creates or edits a security, e.g. a stock or an ETF. Ticker, currency and
 * exchange identify the security and cannot be changed later. Closes with the
 * saved security.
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
            this.dialogRef.close(await this.save(f().value()));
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

  private async save(model: SecurityModel): Promise<SecurityDto> {
    const details = {
      name: model.name.trim(),
      isin: orNull(model.isin.toUpperCase()),
      countryCode: orNull(model.countryCode.toUpperCase()),
      assetClass: orNull<NonNullable<SecurityDto['assetClass']>>(
        model.assetClass ?? ''
      ),
      assetSubClass: orNull<NonNullable<SecurityDto['assetSubClass']>>(
        model.assetSubClass ?? ''
      ),
    };
    if (this.entity) {
      await lastValueFrom(
        this.service.update(this.entity.id, createPayload(details))
      );
      return { ...this.entity, ...details } as SecurityDto;
    }
    return lastValueFrom(
      this.service.create(
        createPayload({
          ...details,
          ticker: model.ticker.trim().toUpperCase(),
          currency: model.currency,
          exchangeOperatingMic: orNull(
            model.exchangeOperatingMic.toUpperCase()
          ),
        })
      )
    );
  }
}
