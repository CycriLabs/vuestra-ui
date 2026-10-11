import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Progress } from '@eam-js/components/progress';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'progress-docs',
  imports: [DemoComponents, Progress],
  template: `
    <demo-container>
      <demo-title>Progress Component</demo-title>
      <demo-description>
        The <code>vx-progress</code> component is used to display progress bars.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-progress percentage="30" />
      </demo-section>

      <demo-section id="inverted" title="Inverted Progress">
        <vx-progress inverted percentage="30" />
      </demo-section>

      <demo-section id="labeled-progress" title="Labeled Progress">
        <vx-progress label="Estimated" percentage="23" />
        <vx-progress label="Estimated" percentage="23" valueLabel="3w" />
        <vx-progress percentage="23" valueLabel="90c" />
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <vx-progress label="Small" percentage="75" size="s" />
        <vx-progress label="Default" percentage="75" />
        <vx-progress label="Large" percentage="75" size="l" />
      </demo-section>

      <demo-section id="types" title="Types">
        <vx-progress label="Primary" percentage="75" type="primary" />
        <vx-progress label="Secondary" percentage="75" type="secondary" />
        <vx-progress label="Success" percentage="75" type="success" />
        <vx-progress label="Danger" percentage="75" type="error" />
        <vx-progress label="Warning" percentage="75" type="warning" />
        <vx-progress label="Info" percentage="75" type="info" />
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDocs {}
