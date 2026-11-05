import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  focusFirstInvalidField,
  Hint,
  Label,
  UIFormField,
} from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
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
        The <code>vx-form-field</code> component is used to handle errors and
        hints within a form.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <form>
          <vx-form-field>
            <label for="email" vxLabel>Email</label>
            <input id="email" placeholder="Email" type="email" vx-input />
            <vx-hint>We'll never share your email.</vx-hint>
          </vx-form-field>
        </form>
      </demo-section>

      <demo-section id="validation" title="Validation">
        <p>
          A field shows its error state once it is invalid and touched, i.e.
          after it was blurred or the form was submitted. The label and the
          control turn red and the first error replaces
          <code>vx-hint</code>. The error's <code>message</code> is shown if the
          validator sets one, otherwise a generic translated message
          (<code>formErrors.&lt;kind&gt;</code>). A projected
          <code>vx-error</code> overrides both. Submitting an invalid form
          focuses the first invalid control when
          <code>focusFirstInvalidField</code> is used as
          <code>onInvalid</code> handler.
        </p>
        <p>
          Fields with an active <code>required()</code> rule get an asterisk
          after the label (<code>data-required</code> on
          <code>vx-form-field</code>); it follows conditional rules and is
          hidden from screen readers, as <code>[formField]</code> already marks
          the control as required. Use <code>hideRequiredMarker</code> to hide
          it.
        </p>

        <form class="flex flex-col gap-4" [formRoot]="form">
          <vx-form-field>
            <label for="validation-name" vxLabel>Name</label>
            <input
              id="validation-name"
              placeholder="Name"
              type="text"
              vx-input
              [formField]="form.name"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="validation-email" vxLabel>Email</label>
            <input
              id="validation-email"
              placeholder="Email"
              type="email"
              vx-input
              [formField]="form.email"
            />
            <vx-hint>We'll never share your email.</vx-hint>
          </vx-form-field>

          <div>
            <button type="submit" vxButton>Submit</button>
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
