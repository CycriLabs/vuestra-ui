import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AvatarGroupComponent } from '@eam-js/components/avatar-group';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'avatar-group',
  imports: [DemoComponents, AvatarComponent, AvatarGroupComponent],
  template: `
    <demo-container>
      <demo-title>Avatar Group Component</demo-title>
      <demo-description>
        The <code>eamx-avatar-group</code> component allows you to display
        multiple avatars in a grouped layout with overlapping.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-avatar-group>
          <eamx-avatar
            color="#3b82f6"
            label="John Doe"
            shape="circle"
            size="m"
          />
          <eamx-avatar
            color="#ef4444"
            label="Jane Smith"
            shape="circle"
            size="m"
          />
          <eamx-avatar
            color="#10b981"
            label="Bob Wilson"
            shape="circle"
            size="m"
          />
        </eamx-avatar-group>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>styleClass</code>: string - Additional CSS classes to apply
          </li>
          <li><code>style</code>: object - Inline styles to apply</li>
        </ul>

        <h4>Usage with Avatar Components</h4>
        <p>
          Simply wrap multiple <code>eamx-avatar</code> components inside
          <code>eamx-avatar-group</code>:
        </p>
        <pre><code>&lt;eamx-avatar-group&gt;
  &lt;eamx-avatar label="User 1" color="#3b82f6" shape="circle"&gt;&lt;/eamx-avatar&gt;
  &lt;eamx-avatar label="User 2" color="#ef4444" shape="circle"&gt;&lt;/eamx-avatar&gt;
  &lt;eamx-avatar label="User 3" color="#10b981" shape="circle"&gt;&lt;/eamx-avatar&gt;
&lt;/eamx-avatar-group&gt;</code></pre>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupDocs {}
