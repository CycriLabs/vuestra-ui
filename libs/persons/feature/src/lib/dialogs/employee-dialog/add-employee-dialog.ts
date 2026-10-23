import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { Button } from '@eam-js/components/button';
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
import { Select } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { AddEmployeeDto, OrganizationRole } from '@eam-js/persons/api';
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
    MatDatepickerModule,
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
            <input
              id="employee-start-date"
              vxInput
              [formField]="form.startDate"
              [matDatepicker]="startDatepicker"
            />
            <mat-datepicker-toggle matIconSuffix [for]="startDatepicker" />
            <mat-datepicker #startDatepicker />
          </vx-form-field>
          <vx-form-field>
            <label for="employee-end-date" vxLabel>{{ t('endDate') }}</label>
            <input
              id="employee-end-date"
              vxInput
              [formField]="form.endDate"
              [matDatepicker]="endDatepicker"
            />
            <mat-datepicker-toggle matIconSuffix [for]="endDatepicker" />
            <mat-datepicker #endDatepicker />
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
  providers: [provideDateFnsAdapter()],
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
