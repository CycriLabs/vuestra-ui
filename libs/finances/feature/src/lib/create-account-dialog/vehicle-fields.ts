import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { MileageUnitNames, MileageUnits } from '@eam-js/finances/api';
import { VehicleModel } from './account-details-model';

@Component({
  selector: 'vehicle-fields',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-accounts'">
      <eamx-form-field>
        <label eamxLabel for="vehicle-make">{{ t('make') }}</label>
        <input
          eamxInput
          id="vehicle-make"
          type="text"
          [formField]="fields().make"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="vehicle-model">{{ t('model') }}</label>
        <input
          eamxInput
          id="vehicle-model"
          type="text"
          [formField]="fields().model"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="vehicle-year">{{ t('year') }}</label>
        <input
          eamxInput
          id="vehicle-year"
          step="1"
          type="number"
          [formField]="fields().year"
        />
      </eamx-form-field>

      <div class="grid grid-cols-[1fr_auto] gap-x-2">
        <eamx-form-field>
          <label eamxLabel for="vehicle-mileage">{{ t('mileage') }}</label>
          <input
            eamxInput
            id="vehicle-mileage"
            step="1"
            type="number"
            [formField]="fields().mileageValue"
          />
        </eamx-form-field>

        <eamx-form-field class="w-28">
          <label eamxLabel for="vehicle-mileage-unit">{{ t('unit') }}</label>
          <eamx-select
            bindValue="value"
            id="vehicle-mileage-unit"
            [clearable]="false"
            [formField]="fields().mileageUnit"
            [items]="mileageUnits"
            [searchable]="false"
          />
        </eamx-form-field>
      </div>
    </ng-container>
  `,
  host: { class: 'grid grid-cols-2 gap-x-3 gap-y-2' },
})
export class VehicleFields {
  readonly fields = input.required<FieldTree<VehicleModel>>();

  protected readonly mileageUnits = MileageUnits.map(value => ({
    value,
    label: MileageUnitNames[value],
  }));
}
