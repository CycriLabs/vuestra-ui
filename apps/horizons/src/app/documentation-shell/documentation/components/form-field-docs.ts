import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  focusFirstInvalidField,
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
        <p>
          A field shows its error state once it is invalid and touched, i.e.
          after it was blurred or the form was submitted. The label and the
          control turn red and the first error replaces
          <code>eamx-hint</code>. The error's <code>message</code> is shown if
          the validator sets one, otherwise a generic translated message
          (<code>formErrors.&lt;kind&gt;</code>). A projected
          <code>eamx-error</code> overrides both. Submitting an invalid form
          focuses the first invalid control when
          <code>focusFirstInvalidField</code> is used as
          <code>onInvalid</code> handler.
        </p>

        <form class="flex flex-col gap-4" [formRoot]="form">
          <eamx-form-field>
            <label eamxLabel for="validation-name">Name</label>
            <input
              eamx-input
              id="validation-name"
              placeholder="Name"
              type="text"
              [formField]="form.name"
            />
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="validation-email">Email</label>
            <input
              eamx-input
              id="validation-email"
              placeholder="Email"
              type="email"
              [formField]="form.email"
            />
            <eamx-hint>We'll never share your email.</eamx-hint>
          </eamx-form-field>

          <div>
            <button eamxButton type="submit">Submit</button>
          </div>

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
})
export class FormFieldDocs {
  protected readonly model = signal({ name: '', email: '' });

  protected readonly form = form(
    this.model,
    schema => {
      required(schema.name, { message: 'A name is required' });
      required(schema.email, { message: 'An email is required' });
      email(schema.email, { message: 'A valid email is required' });
    },
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
