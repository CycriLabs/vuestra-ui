import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AreaUnitNames, AreaUnits } from '@eam-js/finances/api';
import { PropertyModel } from './account-details-model';

@Component({
  selector: 'property-fields',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-accounts'">
      <vx-form-field>
        <label for="property-year-built" vxLabel>
          {{ t('year-built') }}
        </label>
        <input
          id="property-year-built"
          step="1"
          type="number"
          vxInput
          [formField]="fields().yearBuilt"
        />
      </vx-form-field>

      <div class="grid grid-cols-[1fr_auto] gap-x-2">
        <vx-form-field>
          <label for="property-area" vxLabel>{{ t('area') }}</label>
          <input
            id="property-area"
            step=".01"
            type="number"
            vxInput
            [formField]="fields().areaValue"
          />
        </vx-form-field>

        <vx-form-field class="w-28">
          <label for="property-area-unit" vxLabel>{{ t('unit') }}</label>
          <vx-select
            bindValue="value"
            id="property-area-unit"
            [clearable]="false"
            [formField]="fields().areaUnit"
            [items]="areaUnits"
            [searchable]="false"
          />
        </vx-form-field>
      </div>
    </ng-container>
  `,
  host: { class: 'grid grid-cols-2 gap-x-3 gap-y-2' },
})
export class PropertyFields {
  readonly fields = input.required<FieldTree<PropertyModel>>();

  protected readonly areaUnits = AreaUnits.map(value => ({
    value,
    label: AreaUnitNames[value],
  }));
}
