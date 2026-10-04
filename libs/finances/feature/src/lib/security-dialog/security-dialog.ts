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
import { lastValueFrom } from 'rxjs';
import {
  orNull,
  SecurityDialogData,
  SecurityModel,
  toSecurityModel,
} from './security-model';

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
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-investments'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="candlestick_chart">
        {{ t(entity ? 'edit-security' : 'create-security') }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="grid grid-cols-[10rem_1fr] gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="security-ticker">{{ t('ticker') }}</label>
              <input
                eamxInput
                id="security-ticker"
                type="text"
                [formField]="form.ticker"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-name">{{ t('name') }}</label>
              <input
                eamxInput
                id="security-name"
                type="text"
                [formField]="form.name"
              />
            </eamx-form-field>
          </div>

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="security-currency">
                {{ t('currency') }}
              </label>
              <input
                eamxInput
                id="security-currency"
                type="text"
                [formField]="form.currency"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-isin">ISIN</label>
              <input
                eamxInput
                id="security-isin"
                type="text"
                [formField]="form.isin"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-country">
                {{ t('country') }}
              </label>
              <input
                eamxInput
                id="security-country"
                placeholder="DE"
                type="text"
                [formField]="form.countryCode"
              />
            </eamx-form-field>
          </div>

          <div class="grid grid-cols-3 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="security-asset-class">
                {{ t('asset-class') }}
              </label>
              <eamx-select
                bindLabel="name"
                bindValue="id"
                id="security-asset-class"
                [formField]="form.assetClass"
                [items]="assetClasses()"
                [searchable]="false"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-asset-sub-class">
                {{ t('asset-sub-class') }}
              </label>
              <eamx-select
                bindLabel="name"
                bindValue="id"
                id="security-asset-sub-class"
                [formField]="form.assetSubClass"
                [items]="assetSubClasses()"
                [searchable]="false"
              />
            </eamx-form-field>
            <eamx-form-field>
              <label eamxLabel for="security-mic">{{ t('exchange') }}</label>
              <input
                eamxInput
                id="security-mic"
                placeholder="XETR"
                type="text"
                [formField]="form.exchangeOperatingMic"
              />
            </eamx-form-field>
          </div>
          @if (entity) {
            <span class="eamx-text-muted-xs">{{ t('identity-hint') }}</span>
          }
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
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
      pattern(schemaPath.currency, /^[A-Za-z]{3}$/);
      pattern(schemaPath.countryCode, /^([A-Za-z]{2})?$/);
      maxLength(schemaPath.currency, 3);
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
          currency: model.currency.trim().toUpperCase(),
          exchangeOperatingMic: orNull(
            model.exchangeOperatingMic.toUpperCase()
          ),
        })
      )
    );
  }
}
