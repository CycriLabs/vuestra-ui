import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Field, form } from '@angular/forms/signals';
import { BadgeComponent, BadgeType } from '@eam-js/components/badge';
import { DemoComponents } from '../../../../components/demo-components';

interface BadgeOptions {
  label: string;
  type: BadgeType;
  pill: boolean;
  outline: boolean;
}

@Component({
  imports: [Field, DemoComponents, BadgeComponent],
  template: `
    <demo-container>
      <demo-title>Badge Component</demo-title>
      <demo-description>
        The <code>eamx-badge</code> component allows you to display a badge with
        a customizable label, color, and size.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-badge />
      </demo-section>

      <demo-section id="count" title="Count">
        <eamx-badge [count]="10"> Notifications </eamx-badge>
      </demo-section>

      <demo-section id="type" title="Type">
        <eamx-badge [type]="optionsModel().type" />

        <ng-template demo-controls>
          <form>
            <label>
              Type:
              <select [field]="optionsForm.type">
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="sink" title="Sink">
        <eamx-badge
          [outline]="optionsModel().outline"
          [pill]="optionsModel().pill"
          [type]="optionsModel().type"
        >
          {{ optionsModel().label }}
        </eamx-badge>

        <ng-template demo-controls>
          <form>
            <label>
              Label:
              <input type="text" [field]="optionsForm.label" />
            </label>
            <label>
              Type:
              <select [field]="optionsForm.type">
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
              <input type="checkbox" [field]="optionsForm.pill" />
            </label>
            <label>
              Outline:
              <input type="checkbox" [field]="optionsForm.outline" />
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
