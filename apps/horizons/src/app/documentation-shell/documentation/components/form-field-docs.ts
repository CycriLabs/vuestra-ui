import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Hint, Label, UIFormField } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, UIFormField, Hint, Input, Label],
  template: `
    <demo-container>
      <demo-title>Form Field Component</demo-title>
      <demo-description>
        The <code>eamx-form-field</code> component is used to handle errors and
        hints within a form.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <form>
          <eamx-form-field>
            <label eamxLabel for="email">Email</label>
            <input eamx-input id="email" placeholder="Email" type="email" />
            <eamx-hint>We'll never share your email.</eamx-hint>
          </eamx-form-field>
        </form>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldDocs {}
