import { Component, computed, inject, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  required,
  submit,
} from '@angular/forms/signals';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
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
  UpdateAccountDto,
} from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';
import { AccountTypePicker } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';

export interface CreateAccountDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-account-dialog',
  imports: [
    FormField,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
    AccountTypePicker,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onExecute($event)">
      <div eamx-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new account' : 'Update account' }}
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
            <label eamxLabel for="name">Name</label>
            <input eamxInput id="name" type="text" [formField]="form.name" />
            <eamx-hint>Pick a short name for the account.</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="description">Description</label>
            <input
              eamxInput
              id="description"
              type="text"
              [formField]="form.description"
            />
            <eamx-hint>
              Optionally add a description for your account.
            </eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="currency">Currency</label>
            <input
              eamxInput
              id="currency"
              type="text"
              [formField]="form.currency"
            />
            <eamx-hint>Specify the main currency of your account.</eamx-hint>
          </eamx-form-field>
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </eamx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
})
export class CreateAccountDialog {
  private readonly service = inject(AccountsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateAccountDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  readonly mode = computed(() => (this.data?.entity ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  protected readonly model = signal({
    type: (this.data?.entity?.type ?? null) as AccountType | null,
    name: this.data?.entity?.name ?? '',
    description: this.data?.entity?.description ?? '',
    currency: this.data?.entity?.currency ?? '',
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.type);
    required(schemaPath.name);
    required(schemaPath.currency);
    // type and currency of an account cannot be changed
    disabled(schemaPath.type, () => this.mode() === 'UPDATE');
    disabled(schemaPath.currency, () => this.mode() === 'UPDATE');
  });

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const { type, name, description, currency } = f().value();
      const entity = this.data?.entity;
      if (!entity && !type) {
        return;
      }

      const request$: Observable<unknown> = entity
        ? this.service.update(
            entity.id,
            createPayload<UpdateAccountDto>({ name, description })
          )
        : this.service.create(
            createPayload<CreateAccountDto>({
              type: type as AccountType,
              name,
              description,
              currency,
              status: 'ACTIVE',
            })
          );

      try {
        await lastValueFrom(request$.pipe(indicate(this.loading.set)));
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as ApiError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
