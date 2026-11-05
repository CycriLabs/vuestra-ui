import { Component, computed, inject, Signal, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  CreatePersonDto,
  PersonDto,
  PersonType,
  PersonTypeMapping,
} from '@vuestra/persons/api';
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
      <div icon="person" vx-dialog-title>
        {{ t(mode() === 'CREATE' ? 'createTitle' : 'editTitle') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <vx-api-error-box [mutation]="mutation" />
          }

          <vx-form-field>
            <label for="person-type" vxLabel>{{ t('personType') }}</label>
            <vx-select
              bindValue="value"
              id="person-type"
              [formField]="form.personType"
              [items]="personTypeOptions"
              [placeholder]="t('personType')"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="first-name" vxLabel>{{ t('firstName') }}</label>
            <input type="text" vxInput [formField]="form.firstName" />
            @if (form.firstName().invalid()) {
              <vx-error>{{ t('firstNameError') }}</vx-error>
            } @else {
              <vx-hint> {{ t('firstNameHint') }} </vx-hint>
            }
          </vx-form-field>

          <vx-form-field>
            <label for="last-name" vxLabel>{{ t('lastName') }}</label>
            <input type="text" vxInput [formField]="form.lastName" />
            <vx-hint> {{ t('lastNameHint') }} </vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="email" vxLabel>{{ t('email') }}</label>
            <input type="email" vxInput [formField]="form.email" />
            @if (form.email().invalid()) {
              <vx-error>{{ t('emailError') }}</vx-error>
            } @else {
              <vx-hint> {{ t('emailHint') }} </vx-hint>
            }
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          tabindex="-1"
          type="button"
          variant="outline"
          vxButton
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</vx-icon>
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
  protected readonly loading: Signal<boolean> =
    this.store.createPersonMutation.isPending;

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }

    this.model.set({
      ...this.data.entity,
      lastName: '',
      email: this.data.entity.email ?? '',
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
