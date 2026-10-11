import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Badge, BadgeType } from '@eam-js/components/badge';
import { DemoComponents } from '../../../../components/demo-components';

interface BadgeOptions {
  label: string;
  type: BadgeType;
  pill: boolean;
  outline: boolean;
}

@Component({
  imports: [FormField, DemoComponents, Badge],
  template: `
    <demo-container>
      <demo-title>Badge Component</demo-title>
      <demo-description>
        The <code>vx-badge</code> component allows you to display a badge with a
        customizable label, color, and size.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-badge />
        <vx-badge label="Basic Label" />
      </demo-section>

      <demo-section id="types" title="Types">
        <div class="flex flex-wrap gap-2">
          <vx-badge label="Default Label" type="default" />
          <vx-badge label="Primary Label" type="primary" />
          <vx-badge label="Secondary Label" type="secondary" />
          <vx-badge label="Success Label" type="success" />
          <vx-badge label="Warning Label" type="warning" />
          <vx-badge label="Error Label" type="error" />
          <vx-badge label="Info Label" type="info" />
        </div>
      </demo-section>

      <demo-section id="type" title="Type">
        <vx-badge [type]="optionsModel().type" />

        <ng-template demo-controls>
          <form>
            <label>
              Type:
              <select [formField]="optionsForm.type">
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="colors" title="Colors">
        <div class="flex flex-wrap gap-2">
          <vx-badge color="#ff6347" label="Custom Color" />
          <vx-badge color="#4caf50" label="Custom Color" />
          <vx-badge color="#2196f3" label="Custom Color" />
        </div>
      </demo-section>

      <demo-section id="icons" title="Icons">
        <div class="flex flex-wrap gap-2">
          <vx-badge label="Icon Label" prependIcon="health_and_safety" />
          <vx-badge appendIcon="forest" color="#4caf50" label="Icon Label" />
        </div>
      </demo-section>

      <demo-section id="sink" title="Sink">
        <vx-badge
          [label]="optionsModel().label"
          [outline]="optionsModel().outline"
          [pill]="optionsModel().pill"
          [type]="optionsModel().type"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Label:
              <input type="text" [formField]="optionsForm.label" />
            </label>
            <label>
              Type:
              <select [formField]="optionsForm.type">
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </label>
            <label>
              Pill:
              <input type="checkbox" [formField]="optionsForm.pill" />
            </label>
            <label>
              Outline:
              <input type="checkbox" [formField]="optionsForm.outline" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>count</code>: number - The count value of the badge</li>
          <li><code>type</code>: BadgeType - The type of the badge</li>
          <li><code>pill</code>: boolean - Whether the badge is pill-shaped</li>
          <li><code>outline</code>: boolean - Whether the badge is outlined</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDocs {
  protected readonly optionsModel = signal<BadgeOptions>({
    label: 'Badge',
    type: 'primary',
    pill: false,
    outline: false,
  });
  readonly optionsForm = form(this.optionsModel);
}
