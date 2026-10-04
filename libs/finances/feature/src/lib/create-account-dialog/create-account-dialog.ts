import { Component, computed, inject, signal } from '@angular/core';
import {
  apply,
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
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
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  AccountDto,
  type AccountType,
  CreateAccountDto,
  InstitutionDto,
  UpdateAccountDto,
} from '@eam-js/finances/api';
import {
  AccountsApiService,
  InstitutionsApiService,
} from '@eam-js/finances/data-access';
import { AccountTypePicker } from '@eam-js/finances/ui';
import { lastValueFrom, Observable } from 'rxjs';
import {
  accountDetailsSchema,
  AccountModel,
  toAccountDetails,
  toAccountModel,
} from './account-details-model';
import { AccountDetailsFields } from './account-details-fields';

export interface CreateAccountDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-account-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
    AccountTypePicker,
    AccountDetailsFields,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" [formRoot]="form">
      <div eamx-dialog-title [icon]="mode() === 'CREATE' ? 'add_card' : 'edit'">
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-accounts.create-title'
              : 'sec-accounts.update-title'
          )
        }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="flex flex-col gap-1.5">
            <span eamxLabel id="account-type-label">
              {{ t('sec-accounts.type') }}
            </span>
            <account-type-picker
              aria-labelledby="account-type-label"
              [formField]="form.type"
            />
            @if (mode() === 'UPDATE') {
              <span class="eamx-text-muted-xs">{{
                t('sec-accounts.type-immutable')
              }}</span>
            }
          </div>

          <eamx-form-field>
            <label eamxLabel for="name">{{ t('sec-accounts.name') }}</label>
            <input eamxInput id="name" type="text" [formField]="form.name" />
            <eamx-hint>{{ t('sec-accounts.name-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="description">
              {{ t('sec-accounts.description') }}
            </label>
            <input
              eamxInput
              id="description"
              type="text"
              [formField]="form.description"
            />
            <eamx-hint>{{ t('sec-accounts.description-hint') }}</eamx-hint>
          </eamx-form-field>

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="currency">
                {{ t('sec-accounts.currency') }}
              </label>
              <input
                eamxInput
                id="currency"
                type="text"
                [formField]="form.currency"
              />
              <eamx-hint>{{ t('sec-accounts.currency-hint') }}</eamx-hint>
            </eamx-form-field>

            @if (mode() === 'CREATE') {
              <eamx-form-field>
                <label eamxLabel for="initial-balance">
                  {{ t('sec-accounts.opening-balance') }}
                </label>
                <input
                  eamxInput
                  id="initial-balance"
                  step=".01"
                  type="number"
                  [formField]="form.initialBalance"
                />
                <eamx-hint>{{
                  t('sec-accounts.opening-balance-hint')
                }}</eamx-hint>
              </eamx-form-field>
            }

            <eamx-form-field>
              <label eamxLabel for="institution">
                {{ t('sec-accounts.institution') }}
              </label>
              <eamx-collection-select
                bindLabel="name"
                filterProperty="name"
                id="institution"
                orderByProperty="name"
                [dataLoader]="institutionLoader"
                [formField]="form.institution"
                [placeholder]="t('sec-accounts.institution')"
              />
            </eamx-form-field>

            <eamx-form-field>
              <label eamxLabel for="subtype">
                {{ t('sec-accounts.subtype') }}
              </label>
              <input
                eamxInput
                id="subtype"
                type="text"
                [formField]="form.subtype"
              />
              <eamx-hint>{{ t('sec-accounts.subtype-hint') }}</eamx-hint>
            </eamx-form-field>
          </div>

          <account-details-fields [form]="form" />
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('sec-accounts.cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="loading()"
          [loading]="loading()"
        >
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </eamx-icon>
          {{
            t(
              mode() === 'CREATE'
                ? 'sec-accounts.create'
                : 'sec-accounts.update'
            )
          }}
        </button>
      </div>
    </form>
  `,
})
export class CreateAccountDialog {
  private readonly service = inject(AccountsApiService);
  private readonly institutionsService = inject(InstitutionsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateAccountDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  readonly mode = computed(() => (this.data?.entity ? 'UPDATE' : 'CREATE'));
  readonly error = signal('');

  protected readonly institutionLoader: DataLoader<InstitutionDto> = params =>
    this.institutionsService.read(params);

  protected readonly model = signal(toAccountModel(this.data?.entity ?? null));

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.type);
      required(schemaPath.name);
      required(schemaPath.currency);
      // type and currency of an account cannot be changed
      disabled(schemaPath.type, () => this.mode() === 'UPDATE');
      disabled(schemaPath.currency, () => this.mode() === 'UPDATE');

      apply(schemaPath, accountDetailsSchema);
    },
    {
      submission: {
        action: async f => {
          try {
            await lastValueFrom(this.save(f().value()));
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly loading = computed(() => this.form().submitting());

  private save(model: AccountModel): Observable<unknown> {
    const { type, name, description, currency, subtype, institution } = model;
    const common = {
      name,
      description,
      subtype: subtype || null,
      institutionId: institution?.id ?? null,
      ...toAccountDetails(model),
    };

    const entity = this.data?.entity;
    return entity
      ? this.service.update(entity.id, createPayload<UpdateAccountDto>(common))
      : this.service.create(
          createPayload<CreateAccountDto>({
            ...common,
            type: type as AccountType,
            currency,
            status: 'ACTIVE',
            initialBalance: model.initialBalance,
          })
        );
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
