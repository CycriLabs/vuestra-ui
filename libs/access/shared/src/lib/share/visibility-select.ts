import { Component, input, model } from '@angular/core';
import { Visibility } from '@vuestra/access/api';
import { FormFieldImports } from '@vuestra/components/form-field';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { provideAccessI18nScope } from '../i18n';

const VISIBILITIES: Visibility[] = ['PRIVATE', 'AUTHENTICATED'];

/** Selects who can read an entity without owning it or having an entry. */
@Component({
  selector: 'visibility-select',
  imports: [
    TranslocoDirective,
    FormFieldImports,
    Select,
    SelectLabelDef,
    SelectOptionDef,
  ],
  template: `
    <vx-form-field *transloco="let t; prefix: 'access'">
      <label vxLabel [for]="id()">{{ t('visibilityLabel') }}</label>
      <vx-select
        [clearable]="false"
        [id]="id()"
        [items]="visibilities"
        [searchable]="false"
        [value]="visibility()"
        (selectedItems)="onSelect($event)"
      >
        <ng-template let-option vxSelectLabel>
          {{ t('visibility.' + option) }}
        </ng-template>
        <ng-template let-option vxSelectOption>
          {{ t('visibility.' + option) }}
        </ng-template>
      </vx-select>
      <vx-hint>{{ t('visibilityHint.' + visibility()) }}</vx-hint>
    </vx-form-field>
  `,
  providers: [provideAccessI18nScope()],
  host: { class: 'block', '[attr.id]': 'null' },
})
export class VisibilitySelect {
  readonly id = input.required<string>();
  readonly visibility = model.required<Visibility>();

  protected readonly visibilities = VISIBILITIES;

  protected onSelect(visibility: unknown) {
    this.visibility.set(visibility as Visibility);
  }
}
