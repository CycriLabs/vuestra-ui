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

        <vx-form-field>
          <label for="field-preview-name-on-card" vx-label>
            Name on card
          </label>
          <input
            id="field-preview-name-on-card"
            placeholder="John Doe"
            vx-input
          />
        </vx-form-field>

        <div class="grid grid-cols-3 gap-4">
          <vx-form-field class="col-span-2">
            <label for="field-preview-card-number" vx-label>
              Card number
            </label>
            <input
              id="field-preview-card-number"
              placeholder="1234 1234 1234 1234"
              vx-input
            />
            <p vx-hint>Enter your 16-digit card number.</p>
          </vx-form-field>

          <vx-form-field>
            <label for="field-preview-cvv" vx-label>CVV</label>
            <input id="field-preview-cvv" placeholder="123" vx-input />
          </vx-form-field>
        </div>
      </fieldset>

      <fieldset>
        <vx-form-field>
          <label for="field-preview-comments" vx-label>Comments</label>
          <textarea id="field-preview-comments" vx-textarea></textarea>
        </vx-form-field>
      </fieldset>

      <div class="flex gap-2">
        <button type="reset" vx-button>Submit</button>
        <button variant="outline" vx-butotn>Cancel</button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-full max-w-md rounded-lg border p-6',
  },
})
export class FieldDemo {}
