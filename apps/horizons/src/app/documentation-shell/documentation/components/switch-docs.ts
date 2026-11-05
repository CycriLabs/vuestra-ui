import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Switch } from '@vuestra/components/switch';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    JsonPipe,
    FormField,
    FormFieldImports,
    FormRoot,
    DemoComponents,
    Switch,
  ],
  template: `
    <demo-container>
      <demo-title>Switch Component</demo-title>
      <demo-description>
        The <code>vxSwitch</code> component is used to create a toggle switch
        with various options to fit the needs of your application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <label class="flex items-center" for="switch" vxLabel>
          <vx-switch
            class="mr-2"
            id="switch"
            (checkedChange)="onChange($event)"
          />
          Airplane mode
        </label>

        <pre>Checked: {{ basicToggle() }}</pre>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <label class="flex items-center" for="switch-disabled" vxLabel>
          <vx-switch class="mr-2" disabled id="switch-disabled" />
          Airplane mode
        </label>
      </demo-section>

      <demo-section id="readonly-usage" title="Read-only Usage">
        <p>
          A read-only switch stays focusable and isn't dimmed, but can't be
          toggled. Signal forms set it with the <code>readonly()</code> rule.
        </p>
        <label class="flex items-center" for="switch-readonly" vxLabel>
          <vx-switch
            class="mr-2"
            id="switch-readonly"
            readonly
            [checked]="true"
          />
          Airplane mode
        </label>
      </demo-section>

      <demo-section id="label-usage" title="Labels">
        <vx-switch id="switch-label" offLabel="Off" onLabel="On" showLabels />
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <form>
          <label class="flex items-center" for="switch-form" vxLabel>
            <vx-switch
              class="mr-2"
              id="switch-form"
              [formField]="options.enabled"
            />
            Airplane mode
          </label>

          <pre>{{ optionsModel() | json }}</pre>
        </form>
      </demo-section>

      <demo-section id="form-field-usage" title="Form Field">
        <p>
          In a <code>vx-form-field</code>, the switch shows the required marker,
          its error once it was blurred or the form was submitted, and gets the
          focus on an invalid submit.
        </p>
        <form class="flex flex-col items-start gap-4" [formRoot]="consent">
          <vx-form-field>
            <div class="flex items-center gap-2">
              <vx-switch id="switch-consent" [formField]="consent.given" />
              <label for="switch-consent" vxLabel>Share usage data</label>
            </div>
            <vx-hint>Required to continue.</vx-hint>
          </vx-form-field>
          <button type="submit" vx-button>Submit</button>
        </form>
      </demo-section>
    </demo-container>
  `,
})
export class SwitchDocs {
  readonly optionsModel = signal({
    enabled: false,
  });
  readonly options = form(this.optionsModel);

  readonly consent = form(
    signal({ given: false }),
    path => required(path.given, { message: 'Please agree to continue.' }),
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly basicToggle = signal(false);

  onChange(newValue: boolean) {
    this.basicToggle.set(newValue);
  }
}
