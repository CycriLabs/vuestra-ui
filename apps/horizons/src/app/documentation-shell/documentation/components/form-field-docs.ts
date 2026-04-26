import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  provideSignalFormsConfig,
  required,
} from '@angular/forms/signals';
import { NG_STATUS_CLASSES } from '@angular/forms/signals/compat';
import { Button } from '@eam-js/components/button';
import {
  EamxError,
  Hint,
  Label,
  UIFormField,
} from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    JsonPipe,
    FormField,
    FormRoot,
    DemoComponents,
    Button,
    EamxError,
    Hint,
    Input,
    Label,
    UIFormField,
  ],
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

      <demo-section id="validation" title="Validation">
        <form [formRoot]="form">
          <eamx-form-field>
            <label eamxLabel for="email">Email</label>
            <input
              eamx-input
              id="email"
              placeholder="Email"
              type="email"
              [formField]="form.email"
            />
            <eamx-hint>We'll never share your email.</eamx-hint>

            <eamx-error>{{ form.email().errors()[0]?.message }}</eamx-error>
          </eamx-form-field>

          <button eamxButton type="submit" [disabled]="form().invalid()">
            Submit
          </button>

          @let email = form.email();
          <h3>Field State</h3>
          <ul>
            <li [class.active]="email.touched()">
              touched: <strong>{{ email.touched() }}</strong>
            </li>
            <li [class.active]="email.dirty()">
              dirty: <strong>{{ email.dirty() }}</strong>
            </li>
            <li [class.active]="email.valid()">
              valid: <strong>{{ email.valid() }}</strong>
            </li>
            <li [class.active]="email.invalid()">
              invalid: <strong>{{ email.invalid() }}</strong>
            </li>
            <li [class.active]="email.pending()">
              pending: <strong>{{ email.pending() }}</strong>
            </li>
          </ul>
          <h3>Errors</h3>
          <pre>{{ email.errors() | json }}</pre>
        </form>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideSignalFormsConfig({
      classes: NG_STATUS_CLASSES,
    }),
  ],
})
export class FormFieldDocs {
  protected readonly model = signal<{ email: string }>({ email: '' });

  protected readonly form = form(
    this.model,
    schema => {
      email(schema.email, { message: 'An email is required' });
      required(schema.email, { message: 'A valid email is required' });
    },
    {
      submission: {
        action: async f => {
          return f().errors();
        },
      },
    }
  );
}
