import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, LabelComponent],
  template: `
    <demo-container>
      <demo-title>Label Component</demo-title>
      <demo-description>
        The <code>eamx-label</code> component is used to convey small pieces of
        information.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-label label="Basic Label" />
      </demo-section>

      <demo-section id="types" title="Types">
        <div class="flex flex-wrap gap-2">
          <eamx-label label="Default Label" type="default" />
          <eamx-label label="Primary Label" type="primary" />
          <eamx-label label="Secondary Label" type="secondary" />
          <eamx-label label="Success Label" type="success" />
          <eamx-label label="Warning Label" type="warning" />
          <eamx-label label="Error Label" type="error" />
        </div>
      </demo-section>

      <demo-section id="colors" title="Colors">
        <div class="flex flex-wrap gap-2">
          <eamx-label color="#ff6347" label="Custom Color" />
          <eamx-label color="#4caf50" label="Custom Color" />
          <eamx-label color="#2196f3" label="Custom Color" />
        </div>
      </demo-section>

      <demo-section id="icons" title="Icons">
        <div class="flex flex-wrap gap-2">
          <eamx-label label="Icon Label" prependIcon="health_and_safety" />
          <eamx-label appendIcon="forest" color="#4caf50" label="Icon Label" />
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>label</code>: string - Sets the label text</li>
          <li>
            <code>type</code>: 'default' | 'primary' | 'accent' | 'warn' |
            'success' | 'error' - Sets the type of the label for styling
          </li>
          <li>
            <code>color</code>: string - Sets the color of the label &
            background
          </li>
          <li>
            <code>prependIcon</code>: string - Sets an icon to prepend to the
            label
          </li>
          <li>
            <code>appendIcon</code>: string - Sets an icon to append to the
            label
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelDocs {}
