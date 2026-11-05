import { DatePicker } from '@vuestra/components/date-picker';
import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
  validate,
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
import { Select } from '@vuestra/components/select';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { AddEmployeeDto, OrganizationRole } from '@vuestra/persons/api';
import {
  EmploymentDialogData,
  endsBeforeStart,
  formatEmploymentDate,
  roleOptions,
} from './employment-model';

interface AddEmployeeModel {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  role: OrganizationRole;
  startDate: Date | null;
  endDate: Date | null;
}

/**
 * Adds an employee by name and optional email. Closes with the employee to
 * add, or `null` on cancel; saving is up to the caller. Only owners can make
 * the employee an owner.
 */
@Component({
  selector: 'add-employee-dialog',
  imports: [
    DatePicker,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    Select,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.employeeDialog'"
      [formRoot]="form"
    >
      <div icon="person_add" vx-dialog-title>{{ t('addTitle') }}</div>

      <div vx-dialog-content>
        <div class="grid gap-x-3 gap-y-3 sm:grid-cols-2">
          <vx-form-field>
            <label for="employee-first-name" vxLabel>
              {{ t('firstName') }}
            </label>
            <input
              autocomplete="off"
              id="employee-first-name"
              type="text"
              vxInput
              [formField]="form.firstName"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employee-last-name" vxLabel>
              {{ t('lastName') }}
            </label>
            <input
              autocomplete="off"
              id="employee-last-name"
              type="text"
              vxInput
              [formField]="form.lastName"
            />
          </vx-form-field>
          <vx-form-field class="sm:col-span-2">
            <label for="employee-email" vxLabel>{{ t('email') }}</label>
            <input
              autocomplete="off"
              id="employee-email"
              type="email"
              vxInput
              [formField]="form.email"
            />
            <vx-hint>{{ t('emailHint') }}</vx-hint>
          </vx-form-field>
          <vx-form-field>
            <label for="employee-job-title" vxLabel>
              {{ t('jobTitle') }}
            </label>
            <input
              id="employee-job-title"
              type="text"
              vxInput
              [formField]="form.jobTitle"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employee-role" vxLabel>{{ t('role') }}</label>
            <vx-select
              bindValue="value"
              id="employee-role"
              [clearable]="false"
              [formField]="form.role"
              [items]="roles"
              [searchable]="false"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employee-start-date" vxLabel>
              {{ t('startDate') }}
            </label>
            <vx-date-picker
              id="employee-start-date"
              [formField]="form.startDate"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employee-end-date" vxLabel>{{ t('endDate') }}</label>
            <vx-date-picker id="employee-end-date" [formField]="form.endDate" />
          </vx-form-field>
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
          <vx-icon>person_add</vx-icon>
          {{ t('add') }}
        </button>
      </div>
    </form>
  `,
})
export class AddEmployeeDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<AddEmployeeDto | null>>(DialogRef);
  private readonly data = inject<EmploymentDialogData>(DIALOG_DATA);

  protected readonly roles = roleOptions(this.data.myRole, key =>
    this.transloco.translate(key)
  );

  protected readonly model = signal<AddEmployeeModel>({
    firstName: '',
    lastName: '',
    email: '',
    jobTitle: '',
    role: 'EMPLOYEE',
    startDate: null,
    endDate: null,
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.firstName);
      email(schemaPath.email);
      required(schemaPath.role);
      validate(schemaPath.endDate, ({ value, valueOf }) =>
        endsBeforeStart(valueOf(schemaPath.startDate), value())
          ? {
              kind: 'end-before-start',
              message: this.transloco.translate(
                'persons.employeeDialog.endBeforeStart'
              ),
            }
          : undefined
      );
    },
    {
      submission: {
        action: async f => {
          const value = f().value();
          this.dialogRef.close({
            firstName: value.firstName.trim(),
            lastName: value.lastName.trim() || null,
            email: value.email.trim() || null,
            jobTitle: value.jobTitle.trim() || null,
            role: value.role,
            startDate: formatEmploymentDate(value.startDate),
            endDate: formatEmploymentDate(value.endDate),
          });
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
