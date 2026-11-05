import { DatePicker } from '@vuestra/components/date-picker';
import { Component, inject, signal } from '@angular/core';
import {
  disabled,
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
import {
  EmployeeDto,
  OrganizationRole,
  UpdateEmploymentDto,
} from '@vuestra/persons/api';
import {
  EmploymentDialogData,
  endsBeforeStart,
  formatEmploymentDate,
  parseEmploymentDate,
  roleOptions,
} from './employment-model';

export interface EditEmploymentDialogData extends EmploymentDialogData {
  employee: EmployeeDto;
}

interface EditEmploymentModel {
  jobTitle: string;
  role: OrganizationRole;
  startDate: Date | null;
  endDate: Date | null;
}

/**
 * Edits job title, role and dates of an employment, prefilled from
 * `employee`. Closes with the UpdateEmploymentDto to save, or `null` on
 * cancel; saving is up to the caller. Only owners can grant or revoke the role
 * owner, so the role of an owner is fixed for others.
 */
@Component({
  selector: 'edit-employment-dialog',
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
      <div icon="badge" vx-dialog-title>
        {{ t('editTitle', { name: name }) }}
      </div>

      <div vx-dialog-content>
        <div class="grid gap-x-3 gap-y-3 sm:grid-cols-2">
          <vx-form-field>
            <label for="employment-job-title" vxLabel>
              {{ t('jobTitle') }}
            </label>
            <input
              id="employment-job-title"
              type="text"
              vxInput
              [formField]="form.jobTitle"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employment-role" vxLabel>{{ t('role') }}</label>
            <vx-select
              bindValue="value"
              id="employment-role"
              [clearable]="false"
              [formField]="form.role"
              [items]="roles"
              [searchable]="false"
            />
            @if (roleLocked) {
              <vx-hint>{{ t('ownerRoleLocked') }}</vx-hint>
            }
          </vx-form-field>
          <vx-form-field>
            <label for="employment-start-date" vxLabel>
              {{ t('startDate') }}
            </label>
            <vx-date-picker
              id="employment-start-date"
              [formField]="form.startDate"
            />
          </vx-form-field>
          <vx-form-field>
            <label for="employment-end-date" vxLabel>
              {{ t('endDate') }}
            </label>
            <vx-date-picker
              id="employment-end-date"
              [formField]="form.endDate"
            />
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
          <vx-icon>save</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class EditEmploymentDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<UpdateEmploymentDto | null>>(DialogRef);
  private readonly data = inject<EditEmploymentDialogData>(DIALOG_DATA);

  private readonly employee = this.data.employee;
  protected readonly name = [this.employee.firstName, this.employee.lastName]
    .filter(Boolean)
    .join(' ');
  protected readonly roleLocked =
    this.employee.role === 'OWNER' && this.data.myRole !== 'OWNER';
  protected readonly roles = roleOptions(
    this.data.myRole,
    key => this.transloco.translate(key),
    this.employee.role
  );

  protected readonly model = signal<EditEmploymentModel>({
    jobTitle: this.employee.jobTitle ?? '',
    role: this.employee.role,
    startDate: parseEmploymentDate(this.employee.startDate),
    endDate: parseEmploymentDate(this.employee.endDate),
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.role);
      disabled(schemaPath.role, () => this.roleLocked);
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
