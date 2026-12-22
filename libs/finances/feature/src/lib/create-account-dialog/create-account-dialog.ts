import { Component, computed, inject, signal } from '@angular/core';
import {
  apply,
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Visibility } from '@vuestra/access/api';
import { NewEntityAccess } from '@vuestra/access/shared';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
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
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  AccountDto,
  type AccountType,
  CreateAccountDto,
  InstitutionDto,
  UpdateAccountDto,
} from '@vuestra/finances/api';
import {
  AccountsApiService,
  InstitutionsApiService,
} from '@vuestra/finances/data-access';
import { AccountTypePicker, CurrencySelect } from '@vuestra/finances/ui';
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
    CurrencySelect,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NewEntityAccess,
    ApiErrorBox,
    TranslocoDirective,
    AccountTypePicker,
    AccountDetailsFields,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" [formRoot]="form">
      <div vx-dialog-title [icon]="mode() === 'CREATE' ? 'add_card' : 'edit'">
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-accounts.create-title'
              : 'sec-accounts.update-title'
          )
        }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <div class="flex flex-col gap-1.5">
            <span id="account-type-label" vxLabel>
              {{ t('sec-accounts.type') }}
            </span>
            <account-type-picker
              aria-labelledby="account-type-label"
              [formField]="form.type"
            />
            @if (mode() === 'UPDATE') {
              <span class="text-muted-foreground text-xs">{{
                t('sec-accounts.type-immutable')
              }}</span>
            }
          </div>

          <vx-form-field>
            <label for="name" vxLabel>{{ t('sec-accounts.name') }}</label>
            <input id="name" type="text" vxInput [formField]="form.name" />
            <vx-hint>{{ t('sec-accounts.name-hint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="description" vxLabel>
              {{ t('sec-accounts.description') }}
            </label>
            <input
              id="description"
              type="text"
              vxInput
              [formField]="form.description"
            />
            <vx-hint>{{ t('sec-accounts.description-hint') }}</vx-hint>
          </vx-form-field>

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="currency" vxLabel>
                {{ t('sec-accounts.currency') }}
              </label>
              <currency-select id="currency" [formField]="form.currency" />
              <vx-hint>{{ t('sec-accounts.currency-hint') }}</vx-hint>
            </vx-form-field>

            @if (mode() === 'CREATE') {
              <vx-form-field>
                <label for="initial-balance" vxLabel>
                  {{ t('sec-accounts.opening-balance') }}
                </label>
                <input
                  id="initial-balance"
                  step=".01"
                  type="number"
                  vxInput
                  [formField]="form.initialBalance"
                />
                <vx-hint>{{ t('sec-accounts.opening-balance-hint') }}</vx-hint>
              </vx-form-field>
            }

            <vx-form-field>
              <label for="institution" vxLabel>
                {{ t('sec-accounts.institution') }}
              </label>
              <vx-collection-select
                bindLabel="name"
                filterProperty="name"
                id="institution"
                orderByProperty="name"
                [dataLoader]="institutionLoader"
                [formField]="form.institution"
                [placeholder]="t('sec-accounts.institution')"
              />
            </vx-form-field>

            <vx-form-field>
              <label for="subtype" vxLabel>
                {{ t('sec-accounts.subtype') }}
              </label>
              <input
                id="subtype"
                type="text"
                vxInput
                [formField]="form.subtype"
              />
              <vx-hint>{{ t('sec-accounts.subtype-hint') }}</vx-hint>
            </vx-form-field>
          </div>

          <account-details-fields [form]="form" />

          @if (mode() === 'CREATE') {
            <new-entity-access
              organizationPermission="READ"
              [(organizationId)]="organizationId"
              [(visibility)]="visibility"
            />
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="loading()"
          (click)="onCancel()"
        >
          {{ t('sec-accounts.cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="loading()"
          [loading]="loading()"
        >
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </vx-icon>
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
  readonly error = signal<ApiError | null>(null);

  protected readonly institutionLoader: DataLoader<InstitutionDto> = params =>
    this.institutionsService.read(params);

  protected readonly model = signal(toAccountModel(this.data?.entity ?? null));

  protected readonly organizationId = signal<string | null>(null);
  protected readonly visibility = signal<Visibility>('PRIVATE');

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
            this.error.set(err as ApiError);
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
            organizationId: this.organizationId() ?? undefined,
            visibility: this.visibility(),
          })
        );
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
