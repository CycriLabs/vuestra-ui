import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AvatarGroupComponent } from '@eam-js/components/avatar-group';
import { DemoSection } from '../../../components/demo-section';

@Component({
  imports: [DemoSection, AvatarComponent, AvatarGroupComponent],
  selector: 'avatar-group',
  template: `
    <div class="demo-container d-flex flex-column gap-3">
      <h2>Avatar Group Component</h2>
      <p>
        The <code>eamx-avatar-group</code> component allows you to display
        multiple avatars in a grouped layout with overlapping.
      </p>

      <demo-section title="Basic Usage" id="basic-usage">
        <eamx-avatar-group>
          <eamx-avatar
            label="John Doe"
            color="#3b82f6"
            shape="circle"
            size="m"
          />
          <eamx-avatar
            label="Jane Smith"
            color="#ef4444"
            shape="circle"
            size="m"
          />
          <eamx-avatar
            label="Bob Wilson"
            color="#10b981"
            shape="circle"
            size="m"
          />
        </eamx-avatar-group>
      </demo-section>

      <section class="demo-section">
        <h3>API Reference</h3>
        <div class="api-docs">
          <h4>AvatarGroupComponent Inputs</h4>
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
        </div>
      </section>
    </div>
  `,
  styles: `
    .demo-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .demo-section {
      margin-bottom: 32px;
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      background-color: #ffffff;
    }

    .demo-section h3 {
      margin-top: 0;
      margin-bottom: 16px;
      color: #374151;
      font-weight: 600;
    }

    .demo-section h4 {
      margin-bottom: 8px;
      color: #6b7280;
      font-size: 14px;
      font-weight: 500;
    }

    .size-demo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
    }

    .size-example {
      padding: 16px;
      border: 1px solid #f3f4f6;
      border-radius: 6px;
      background-color: #f9fafb;
    }

    .api-docs {
      background-color: #f8fafc;
      padding: 16px;
      border-radius: 6px;
      border-left: 4px solid #3b82f6;
    }

    .api-docs ul {
      margin: 8px 0;
      padding-left: 20px;
    }

    .api-docs li {
      margin-bottom: 4px;
    }

    .api-docs code {
      background-color: #e5e7eb;
      padding: 2px 4px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 13px;
    }

    .api-docs pre {
      background-color: #1f2937;
      color: #f9fafb;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 12px 0;
    }

    .api-docs pre code {
      background-color: transparent;
      padding: 0;
      color: inherit;
    }

    .custom-group {
      /* Example custom styling */
      padding: 8px;
      background-color: #f3f4f6;
      border-radius: 12px;
    }

    h2 {
      color: #111827;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 8px;
      margin-bottom: 24px;
    }

    p {
      color: #6b7280;
      margin-bottom: 24px;
      line-height: 1.6;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupDocs {}
