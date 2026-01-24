import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormField as SignalFormField,
  form,
  required,
  submit,
} from '@angular/forms/signals';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Button } from '@eam-js/components/button';
import { FormField, Hint, Label } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  AccountDto,
  AccountStatus,
  CreateAccountDto,
} from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';

export interface CreateAccountDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-account-dialog',
  imports: [
    SignalFormField,
    MatDialogModule,
    Button,
    FormField,
    Icon,
    Input,
    Label,
    LoadingButtonDirective,
    NotificationBox,
    Hint,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div mat-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new account' : 'Update account' }}
      </div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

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

      <div mat-dialog-actions>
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountDialog {
  private readonly service = inject(AccountsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateAccountDialogData>(MAT_DIALOG_DATA);

  protected readonly model = signal({
    name: '',
    description: '',
    currency: '',
    status: AccountStatus.ACTIVE,
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.currency);
  });

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = f().value();
      const serviceMethod =
        this.mode() === 'CREATE'
          ? (payload: ProcessRequestDto<CreateAccountDto>) =>
              this.service.create(payload)
          : (payload: ProcessRequestDto<CreateAccountDto>) =>
              this.service.update(this.data.entity!.id, payload);

      try {
        await lastValueFrom(
          (
            serviceMethod(
              createPayload({
                ...payload,
                status: AccountStatus.ACTIVE,
              })
            ) as Observable<unknown>
          ).pipe(indicate(this.loading.set))
        );
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as HttpError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
