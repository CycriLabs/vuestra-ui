import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { RoleDto } from '@vuestra/access/api';
import { Button } from '@vuestra/components/button';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Textarea } from '@vuestra/components/textarea';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { RoleActions } from './role-actions';
import { roleSchema } from './role-schema';

/** Creates a role without permissions and closes with it. */
@Component({
  selector: 'create-role-dialog',
  imports: [
    ApiErrorBox,
    Button,
    DialogImports,
    FormField,
    FormFieldImports,
    FormRoot,
    Icon,
    Input,
    LoadingButtonDirective,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form *transloco="let t; prefix: 'roles'" [formRoot]="form">
      <div icon="shield_person" vx-dialog-title>{{ t('createTitle') }}</div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (mutation.error()) {
          <vx-api-error-box [apiError]="mutation.error()" />
        }
        <vx-form-field>
          <label for="create-role-name" vxLabel>{{ t('name') }}</label>
          <input
            autocomplete="off"
            id="create-role-name"
            type="text"
            vxInput
            [formField]="form.name"
          />
        </vx-form-field>
        <vx-form-field>
          <label for="create-role-description" vxLabel>
            {{ t('description') }}
          </label>
          <textarea
            id="create-role-description"
            vxTextarea
            [formField]="form.description"
          ></textarea>
          <vx-hint>{{ t('createHint') }}</vx-hint>
        </vx-form-field>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="mutation.isPending()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="mutation.isPending()"
          [loading]="mutation.isPending()"
        >
          <vx-icon>add</vx-icon> {{ t('create') }}
        </button>
      </div>
    </form>
  `,
  providers: [RoleActions],
})
export class CreateRoleDialog {
  private readonly dialogRef = inject<DialogRef<RoleDto>>(DialogRef);
  protected readonly mutation = inject(RoleActions).createMutation;

  protected readonly form = form(
    signal({ name: '', description: '' }),
    roleSchema(),
    {
      submission: {
        action: async f => {
          try {
            this.dialogRef.close(
              await this.mutation.mutateAsync({
                ...f().value(),
                permissions: [],
              })
            );
          } catch {
            // shown above the form
          }
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected onCancel() {
    this.dialogRef.close();
  }
}
