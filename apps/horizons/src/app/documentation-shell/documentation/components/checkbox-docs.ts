import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Checkbox } from '@eam-js/components/checkbox';
import { Label } from '@eam-js/components/form-field';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [JsonPipe, FormField, DemoComponents, Checkbox, Label],
  template: `
    <demo-container>
      <demo-title>Checkbox Component</demo-title>
      <demo-description>
        The <code>eamx-checkbox</code> component is used to create a checkbox
        with various options to fit the needs of your application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-2">
          <eamx-checkbox id="checkbox" (checkedChange)="onChange($event)" />
          <label eamxLabel for="checkbox"> Airplane mode </label>
        </div>

        <pre>Checked: {{ basicToggle() }}</pre>
      </demo-section>

      <demo-section id="indeterminate-usage" title="Indeterminate State">
        <div class="flex items-center gap-2">
          <eamx-checkbox
            id="checkbox-indeterminate"
            [checked]="allSelected()"
            [indeterminate]="someSelected()"
            (checkedChange)="toggleAll($event)"
          />
          <label eamxLabel for="checkbox-indeterminate">Select all</label>
        </div>

        @for (item of items(); track item.id) {
          <eamx-checkbox
            [checked]="item.selected"
            [id]="'id-' + item.id"
            (checkedChange)="toggleItem(item.id, $event)"
          />
          <label eamxLabel [for]="'id-' + item.id"> {{ item.name }} </label>
        }
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <div class="flex items-center gap-2">
          <eamx-checkbox disabled id="checkbox-disabled" />
          <label eamxLabel for="checkbox-disabled"> Airplane mode </label>
        </div>
      </demo-section>

      <demo-section id="required-usage" title="Required Usage">
        <div class="flex items-center gap-2">
          <eamx-checkbox id="checkbox-required" required />
          <label eamxLabel for="checkbox-required"> Airplane mode </label>
        </div>
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <form>
          <div class="flex items-center gap-2">
            <eamx-checkbox id="checkbox-form" [formField]="options.enabled" />
            <label eamxLabel for="checkbox-form"> Airplane mode </label>
          </div>

          <pre>{{ optionsModel() | json }}</pre>
        </form>
      </demo-section>

      <demo-section id="custom-aria" title="Custom ARIA Attributes">
        <div class="flex items-center gap-2">
          <eamx-checkbox
            ariaDescribedby="privacy-description"
            ariaLabel="Accept privacy policy"
            id="privacy-description"
          />

          <label eamxLabel for="privacy-description">
            By checking this box, you agree to our privacy policy.
          </label>
        </div>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxDocs {
  readonly optionsModel = signal({
    enabled: false,
  });
  readonly options = form(this.optionsModel);

  readonly basicToggle = signal(false);

  readonly items = signal([
    { id: 1, name: 'Item 1', selected: false },
    { id: 2, name: 'Item 2', selected: true },
    { id: 3, name: 'Item 3', selected: false },
  ]);
  readonly allSelected = computed(() =>
    this.items().every(item => item.selected)
  );
  readonly someSelected = computed(() => {
    const selected = this.items().filter(item => item.selected);
    return selected.length > 0 && selected.length < this.items().length;
  });

  onChange(newValue: boolean) {
    this.basicToggle.set(newValue);
  }

  toggleAll(checked: boolean) {
    this.items.update(items =>
      items.map(item => ({ ...item, selected: checked }))
    );
  }

  toggleItem(id: number, selected: boolean) {
    this.items.update(items =>
      items.map(item =>
        item.id === id ? { ...item, selected: selected } : item
      )
    );
  }
}
