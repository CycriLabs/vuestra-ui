import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LabelComponent } from '@eam-js/components/label';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [DemoComponents, LabelComponent],
  template: `
    <demo-container>
      <demo-title>Label Component</demo-title>
      <demo-description>
        The <code>eamx-label</code> component is used to convey small pieces of
        information.
      </demo-description>

      <demo-section title="Basic Usage" id="basic-usage">
        <eamx-label label="Basic Label" />
      </demo-section>

      <demo-section title="Types" id="types">
        <div class="d-flex flex-wrap gap-2">
          <eamx-label label="Default Label" type="default" />
          <eamx-label label="Primary Label" type="primary" />
          <eamx-label label="Accent Label" type="accent" />
          <eamx-label label="Warn Label" type="warn" />
          <eamx-label label="Success Label" type="success" />
          <eamx-label label="Error Label" type="error" />
        </div>
      </demo-section>

      <demo-section title="Colors" id="colors">
        <div class="d-flex flex-wrap gap-2">
          <eamx-label label="Custom Color" color="#ff6347" />
          <eamx-label label="Custom Color" color="#4caf50" />
          <eamx-label label="Custom Color" color="#2196f3" />
        </div>
      </demo-section>

      <demo-section title="Icons" id="icons">
        <div class="d-flex flex-wrap gap-2">
          <eamx-label label="Icon Label" prependIcon="health_and_safety" />
          <eamx-label label="Icon Label" appendIcon="forest" color="#4caf50" />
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
