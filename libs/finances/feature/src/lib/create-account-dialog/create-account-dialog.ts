import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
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
    FormField,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div vx-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new account' : 'Update account' }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-form-field>
            <label for="name" vxLabel>Name</label>
            <input id="name" type="text" vxInput [formField]="form.name" />
            <vx-hint>Pick a short name for the account.</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="description" vxLabel>Description</label>
            <input
              id="description"
              type="text"
              vxInput
              [formField]="form.description"
            />
            <vx-hint> Optionally add a description for your account. </vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="currency" vxLabel>Currency</label>
            <input
              id="currency"
              type="text"
              vxInput
              [formField]="form.currency"
            />
            <vx-hint>Specify the main currency of your account.</vx-hint>
          </vx-form-field>
        </div>
      </div>

      <div vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          Cancel
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </vx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountDialog {
  private readonly service = inject(AccountsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateAccountDialogData>(DIALOG_DATA);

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
