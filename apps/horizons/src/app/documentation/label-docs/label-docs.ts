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
        <eamx-label label="Default Label" />
        <eamx-label label="Primary Label" type="primary" />
        <eamx-label label="Accent Label" type="accent" />
        <eamx-label label="Warn Label" type="warn" />
        <eamx-label label="Colored" color="#3b82f6" />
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
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelDocs {}
