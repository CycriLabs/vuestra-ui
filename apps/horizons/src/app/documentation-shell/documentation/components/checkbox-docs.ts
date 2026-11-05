import { JsonPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Checkbox } from '@vuestra/components/checkbox';
import { Button } from '@vuestra/components/button';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    JsonPipe,
    FormField,
    FormFieldImports,
    FormRoot,
    DemoComponents,
    Checkbox,
  ],
  template: `
    <demo-container>
      <demo-title>Checkbox Component</demo-title>
      <demo-description>
        The <code>vx-checkbox</code> component is used to create a checkbox with
        various options to fit the needs of your application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-2">
          <vx-checkbox id="checkbox" (checkedChange)="onChange($event)" />
          <label for="checkbox" vxLabel> Airplane mode </label>
        </div>

        <pre>Checked: {{ basicToggle() }}</pre>
      </demo-section>

      <demo-section id="indeterminate-usage" title="Indeterminate State">
        <div class="flex items-center gap-2">
          <vx-checkbox
            id="checkbox-indeterminate"
            [checked]="allSelected()"
            [indeterminate]="someSelected()"
            (checkedChange)="toggleAll($event)"
          />
          <label for="checkbox-indeterminate" vxLabel>Select all</label>
        </div>

        @for (item of items(); track item.id) {
          <vx-checkbox
            [checked]="item.selected"
            [id]="'id-' + item.id"
            (checkedChange)="toggleItem(item.id, $event)"
          />
          <label vxLabel [for]="'id-' + item.id"> {{ item.name }} </label>
        }
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <div class="flex items-center gap-2">
          <vx-checkbox disabled id="checkbox-disabled" />
          <label for="checkbox-disabled" vxLabel> Airplane mode </label>
        </div>
      </demo-section>

      <demo-section id="readonly-usage" title="Read-only Usage">
        <p>
          A read-only checkbox stays focusable and isn't dimmed, but can't be
          changed. Signal forms set it with the <code>readonly()</code> rule.
        </p>
        <div class="flex items-center gap-2">
          <vx-checkbox id="checkbox-readonly" readonly [checked]="true" />
          <label for="checkbox-readonly" vxLabel>Airplane mode</label>
        </div>
      </demo-section>

      <demo-section id="required-usage" title="Required Usage">
        <div class="flex items-center gap-2">
          <vx-checkbox id="checkbox-required" required />
          <label for="checkbox-required" vxLabel> Airplane mode </label>
        </div>
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <form>
          <div class="flex items-center gap-2">
            <vx-checkbox id="checkbox-form" [formField]="options.enabled" />
            <label for="checkbox-form" vxLabel> Airplane mode </label>
          </div>

          <pre>{{ optionsModel() | json }}</pre>
        </form>
      </demo-section>

      <demo-section id="form-field-usage" title="Form Field">
        <p>
          In a <code>vx-form-field</code>, the checkbox shows the required
          marker, its error once it was blurred or the form was submitted, and
          gets the focus on an invalid submit.
        </p>
        <form class="flex flex-col items-start gap-4" [formRoot]="terms">
          <vx-form-field>
            <div class="flex items-center gap-2">
              <vx-checkbox id="checkbox-terms" [formField]="terms.accepted" />
              <label for="checkbox-terms" vxLabel>Accept the terms</label>
            </div>
            <vx-hint>Required to continue.</vx-hint>
          </vx-form-field>
          <button type="submit" vx-button>Submit</button>
        </form>
      </demo-section>

      <demo-section id="custom-aria" title="Custom ARIA Attributes">
        <div class="flex items-center gap-2">
          <vx-checkbox
            ariaDescribedby="privacy-description"
            ariaLabel="Accept privacy policy"
            id="privacy-description"
          />

          <label for="privacy-description" vxLabel>
            By checking this box, you agree to our privacy policy.
          </label>
        </div>
      </demo-section>
    </demo-container>
  `,
})
export class CheckboxDocs {
  readonly optionsModel = signal({
    enabled: false,
  });
  readonly options = form(this.optionsModel);

  readonly terms = form(
    signal({ accepted: false }),
    path => required(path.accepted, { message: 'Please accept the terms.' }),
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );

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
