import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Label } from '@eam-js/components/form-field';
import { Switch } from '@eam-js/components/switch';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [JsonPipe, FormField, DemoComponents, Label, Switch],
  template: `
    <demo-container>
      <demo-title>Switch Component</demo-title>
      <demo-description>
        The <code>eamxSwitch</code> component is used to create a toggle switch
        with various options to fit the needs of your application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <label class="flex items-center" eamxLabel for="switch">
          <eamx-switch
            class="mr-2"
            id="switch"
            (checkedChange)="onChange($event)"
          />
          Airplane mode
        </label>

        <pre>Checked: {{ basicToggle() }}</pre>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <label class="flex items-center" eamxLabel for="switch-disabled">
          <eamx-switch class="mr-2" disabled id="switch-disabled" />
          Airplane mode
        </label>
      </demo-section>

      <demo-section id="label-usage" title="Labels">
        <eamx-switch id="switch-label" offLabel="Off" onLabel="On" showLabels />
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <form>
          <label class="flex items-center" eamxLabel for="switch-form">
            <eamx-switch
              class="mr-2"
              id="switch-form"
              [formField]="options.enabled"
            />
            Airplane mode
          </label>

          <pre>{{ optionsModel() | json }}</pre>
        </form>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchDocs {
  readonly optionsModel = signal({
    enabled: false,
  });
  readonly options = form(this.optionsModel);

  readonly basicToggle = signal(false);

  onChange(newValue: boolean) {
    this.basicToggle.set(newValue);
  }
}
