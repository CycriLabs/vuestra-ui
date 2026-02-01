import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Hint, Label, UIFormField } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { Textarea } from '@eam-js/components/textarea';

@Component({
  selector: 'field-demo',
  imports: [Hint, Input, Label, UIFormField, Button, Textarea],
  template: `
    <form>
      <fieldset>
        <legend>Payment Method</legend>
        <p>All transactions are secure and encrypted</p>

        <eamx-form-field>
          <label eamx-label for="field-preview-name-on-card">
            Name on card
          </label>
          <input
            eamx-input
            id="field-preview-name-on-card"
            placeholder="John Doe"
          />
        </eamx-form-field>

        <div class="grid grid-cols-3 gap-4">
          <eamx-form-field class="col-span-2">
            <label eamx-label for="field-preview-card-number">
              Card number
            </label>
            <input
              eamx-input
              id="field-preview-card-number"
              placeholder="1234 1234 1234 1234"
            />
            <p eamx-hint>Enter your 16-digit card number.</p>
          </eamx-form-field>

          <eamx-form-field>
            <label eamx-label for="field-preview-cvv">CVV</label>
            <input eamx-input id="field-preview-cvv" placeholder="123" />
          </eamx-form-field>
        </div>
      </fieldset>

      <fieldset>
        <eamx-form-field>
          <label eamx-label for="field-preview-comments">Comments</label>
          <textarea eamx-textarea id="field-preview-comments"></textarea>
        </eamx-form-field>
      </fieldset>

      <div class="flex gap-2">
        <button eamx-button type="reset">Submit</button>
        <button eamx-butotn variant="outline">Cancel</button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-full max-w-md rounded-lg border p-6',
  },
})
export class FieldDemo {}
