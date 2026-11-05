import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MileageUnitNames, MileageUnits } from '@vuestra/finances/api';
import { VehicleModel } from './account-details-model';

@Component({
  selector: 'vehicle-fields',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-accounts'">
      <vx-form-field>
        <label for="vehicle-make" vxLabel>{{ t('make') }}</label>
        <input
          id="vehicle-make"
          type="text"
          vxInput
          [formField]="fields().make"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="vehicle-model" vxLabel>{{ t('model') }}</label>
        <input
          id="vehicle-model"
          type="text"
          vxInput
          [formField]="fields().model"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="vehicle-year" vxLabel>{{ t('year') }}</label>
        <input
          id="vehicle-year"
          step="1"
          type="number"
          vxInput
          [formField]="fields().year"
        />
      </vx-form-field>

      <div class="grid grid-cols-[1fr_auto] gap-x-2">
        <vx-form-field>
          <label for="vehicle-mileage" vxLabel>{{ t('mileage') }}</label>
          <input
            id="vehicle-mileage"
            step="1"
            type="number"
            vxInput
            [formField]="fields().mileageValue"
          />
        </vx-form-field>

        <vx-form-field class="w-28">
          <label for="vehicle-mileage-unit" vxLabel>{{ t('unit') }}</label>
          <vx-select
            bindValue="value"
            id="vehicle-mileage-unit"
            [clearable]="false"
            [formField]="fields().mileageUnit"
            [items]="mileageUnits"
            [searchable]="false"
          />
        </vx-form-field>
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
