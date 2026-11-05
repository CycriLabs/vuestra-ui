import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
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
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreateOrganizationDto } from '@vuestra/persons/api';
import {
  OrganizationDialogData,
  toOrganizationDto,
  toOrganizationModel,
} from './organization-model';

/**
 * Creates an organization or edits one, prefilled from `organization`. Closes
 * with the organization to save, or `null` on cancel; saving is up to the
 * caller.
 */
@Component({
  selector: 'organization-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.organizationDialog'"
      [formRoot]="form"
    >
      <div icon="domain" vx-dialog-title>
        {{ t(isEdit ? 'editTitle' : 'createTitle') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <vx-form-field>
            <label for="organization-name" vxLabel>{{ t('name') }}</label>
            <input
              autocomplete="organization"
              id="organization-name"
              type="text"
              vxInput
              [formField]="form.name"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="organization-email" vxLabel>{{ t('email') }}</label>
            <input
              autocomplete="email"
              id="organization-email"
              type="email"
              vxInput
              [formField]="form.email"
            />
            <vx-hint>{{ t('emailHint') }}</vx-hint>
          </vx-form-field>

          <fieldset class="flex flex-col gap-2">
            <legend class="text-muted-foreground mb-1 text-xs uppercase">
              {{ t('address') }}
            </legend>
            <div class="grid grid-cols-3 gap-x-3 gap-y-2">
              <vx-form-field class="col-span-2">
                <label for="organization-street" vxLabel>
                  {{ t('street') }}
                </label>
                <input
                  autocomplete="address-line1"
                  id="organization-street"
                  type="text"
                  vxInput
                  [formField]="form.street"
                />
              </vx-form-field>
              <vx-form-field>
                <label for="organization-house-number" vxLabel>
                  {{ t('houseNumber') }}
                </label>
                <input
                  id="organization-house-number"
                  type="text"
                  vxInput
                  [formField]="form.houseNumber"
                />
              </vx-form-field>
              <vx-form-field>
                <label for="organization-zip-code" vxLabel>
                  {{ t('zipCode') }}
                </label>
                <input
                  autocomplete="postal-code"
                  id="organization-zip-code"
                  type="text"
                  vxInput
                  [formField]="form.zipCode"
                />
              </vx-form-field>
              <vx-form-field class="col-span-2">
                <label for="organization-city" vxLabel>{{ t('city') }}</label>
                <input
                  autocomplete="address-level2"
                  id="organization-city"
                  type="text"
                  vxInput
                  [formField]="form.city"
                />
              </vx-form-field>
              <vx-form-field class="col-span-2">
                <label for="organization-region" vxLabel>
                  {{ t('region') }}
                </label>
                <input
                  autocomplete="address-level1"
                  id="organization-region"
                  type="text"
                  vxInput
                  [formField]="form.region"
                />
              </vx-form-field>
              <vx-form-field>
                <label for="organization-country" vxLabel>
                  {{ t('country') }}
                </label>
                <input
                  autocomplete="country"
                  id="organization-country"
                  placeholder="DE"
                  type="text"
                  vxInput
                  [formField]="form.country"
                />
              </vx-form-field>
            </div>
          </fieldset>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>{{ isEdit ? 'save' : 'add' }}</vx-icon>
          {{ t(isEdit ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class OrganizationDialog {
  protected readonly dialogRef =
    inject<DialogRef<CreateOrganizationDto | null>>(DialogRef);
  private readonly data = inject<OrganizationDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly isEdit = !!this.data?.organization;

  protected readonly model = signal(
    toOrganizationModel(this.data?.organization)
  );

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.name);
      email(schemaPath.email);
    },
    {
      submission: {
        action: async f => {
          this.dialogRef.close(toOrganizationDto(f().value()));
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
