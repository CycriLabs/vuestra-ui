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
      <eamx-form-field>
        <label eamxLabel for="property-year-built">
          {{ t('year-built') }}
        </label>
        <input
          eamxInput
          id="property-year-built"
          step="1"
          type="number"
          [formField]="fields().yearBuilt"
        />
      </eamx-form-field>

      <div class="grid grid-cols-[1fr_auto] gap-x-2">
        <eamx-form-field>
          <label eamxLabel for="property-area">{{ t('area') }}</label>
          <input
            eamxInput
            id="property-area"
            step=".01"
            type="number"
            [formField]="fields().areaValue"
          />
        </eamx-form-field>

        <eamx-form-field class="w-28">
          <label eamxLabel for="property-area-unit">{{ t('unit') }}</label>
          <eamx-select
            bindValue="value"
            id="property-area-unit"
            [clearable]="false"
            [formField]="fields().areaUnit"
            [items]="areaUnits"
            [searchable]="false"
          />
        </eamx-form-field>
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
