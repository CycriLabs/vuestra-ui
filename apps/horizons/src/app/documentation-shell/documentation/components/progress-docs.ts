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
        The <code>eamx-progress</code> component is used to display progress
        bars.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-progress percentage="30" />
      </demo-section>

      <demo-section id="inverted" title="Inverted Progress">
        <eamx-progress inverted percentage="30" />
      </demo-section>

      <demo-section id="labeled-progress" title="Labeled Progress">
        <eamx-progress label="Estimated" percentage="23" />
        <eamx-progress label="Estimated" percentage="23" valueLabel="3w" />
        <eamx-progress percentage="23" valueLabel="90c" />
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <eamx-progress label="Small" percentage="75" size="s" />
        <eamx-progress label="Default" percentage="75" />
        <eamx-progress label="Large" percentage="75" size="l" />
      </demo-section>

      <demo-section id="types" title="Types">
        <eamx-progress label="Primary" percentage="75" type="primary" />
        <eamx-progress label="Secondary" percentage="75" type="secondary" />
        <eamx-progress label="Success" percentage="75" type="success" />
        <eamx-progress label="Danger" percentage="75" type="error" />
        <eamx-progress label="Warning" percentage="75" type="warning" />
        <eamx-progress label="Info" percentage="75" type="info" />
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDocs {}
