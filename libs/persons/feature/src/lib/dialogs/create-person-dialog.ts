import { Component, computed, inject, signal } from '@angular/core';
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
import { ApiErrorBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreatePersonDto,
  PersonDto,
  PersonType,
  PersonTypeMapping,
} from '@eam-js/persons/api';
import { PersonsOverviewStore } from '../persons-overview/persons-overview-store';

export interface CreatePersonDialogData {
  entity: PersonDto | null;
}

@Component({
  selector: 'create-person-dialog',
  imports: [
    FormField,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    Select,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.createPersonDialog'"
      (submit)="onCreate($event)"
    >
      <div eamx-dialog-title icon="person">
        {{ t(mode() === 'CREATE' ? 'createTitle' : 'editTitle') }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-form-field>
            <label eamxLabel for="person-type">{{ t('personType') }}</label>
            <eamx-select
              bindValue="value"
              id="person-type"
              [formField]="form.personType"
              [items]="personTypeOptions"
              [placeholder]="t('personType')"
            />
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="first-name">{{ t('firstName') }}</label>
            <input eamxInput type="text" [formField]="form.firstName" />
            @if (form.firstName().invalid()) {
              <eamx-error>{{ t('firstNameError') }}</eamx-error>
            } @else {
              <eamx-hint> {{ t('firstNameHint') }} </eamx-hint>
            }
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="last-name">{{ t('lastName') }}</label>
            <input eamxInput type="text" [formField]="form.lastName" />
            <eamx-hint> {{ t('lastNameHint') }} </eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="email">{{ t('email') }}</label>
            <input eamxInput type="email" [formField]="form.email" />
            @if (form.email().invalid()) {
              <eamx-error>{{ t('emailError') }}</eamx-error>
            } @else {
              <eamx-hint> {{ t('emailHint') }} </eamx-hint>
            }
          </eamx-form-field>
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamxButton
          tabindex="-1"
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ t(mode() === 'CREATE' ? 'create' : 'update') }}
        </button>
      </div>
    </form>
  `,
})
export class CreatePersonDialog {
  private readonly store = inject(PersonsOverviewStore);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreatePersonDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    personType: 'NATURAL' as PersonType,
    firstName: '',
    lastName: '',
    email: '',
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.personType);
    required(schemaPath.firstName);
    required(schemaPath.email);
  });

  protected readonly personTypeOptions = Object.entries(PersonTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  protected readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  protected readonly mutation = this.store.createPersonMutation;
  protected readonly error = this.store.createPersonMutation.error;
  protected readonly loading = this.store.createPersonMutation.isPending;

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }

    this.model.set({
      ...this.data.entity,
      lastName: '',
    });
  }

  onCreate(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const formValue = f().value();

      const payload = {
        ...formValue,
      } satisfies CreatePersonDto;

      this.store.createPersonMutation.mutate(
        { payload },
        {
          onSuccess: () => this.dialogRef.close(true),
        }
      );
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
