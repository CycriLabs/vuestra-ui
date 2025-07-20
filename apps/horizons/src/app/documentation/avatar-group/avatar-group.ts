import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AvatarGroupComponent } from '@eam-js/components/avatar-group';

@Component({
  imports: [AvatarComponent, AvatarGroupComponent],
  selector: 'avatar-group',
  template: `
    <div class="demo-container">
      <h2>Avatar Group Component</h2>
      <p>
        The AvatarGroupComponent allows you to display multiple avatars in a
        grouped layout with overlapping.
      </p>

      <section class="demo-section">
        <h3>Basic Usage</h3>
        <eamx-avatar-group>
          <eamx-avatar
            label="John Doe"
            color="#3b82f6"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="Jane Smith"
            color="#ef4444"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="Bob Wilson"
            color="#10b981"
            shape="circle"
            size="m"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

      <section class="demo-section">
        <h3>Different Sizes</h3>
        <div class="size-demo">
          <div class="size-example">
            <h4>Small (s)</h4>
            <eamx-avatar-group>
              <eamx-avatar
                label="A"
                color="#8b5cf6"
                shape="circle"
                size="s"
              ></eamx-avatar>
              <eamx-avatar
                label="B"
                color="#f59e0b"
                shape="circle"
                size="s"
              ></eamx-avatar>
              <eamx-avatar
                label="C"
                color="#ec4899"
                shape="circle"
                size="s"
              ></eamx-avatar>
            </eamx-avatar-group>
          </div>

          <div class="size-example">
            <h4>Medium (m)</h4>
            <eamx-avatar-group>
              <eamx-avatar
                label="A"
                color="#8b5cf6"
                shape="circle"
                size="m"
              ></eamx-avatar>
              <eamx-avatar
                label="B"
                color="#f59e0b"
                shape="circle"
                size="m"
              ></eamx-avatar>
              <eamx-avatar
                label="C"
                color="#ec4899"
                shape="circle"
                size="m"
              ></eamx-avatar>
            </eamx-avatar-group>
          </div>

          <div class="size-example">
            <h4>Large (l)</h4>
            <eamx-avatar-group>
              <eamx-avatar
                label="A"
                color="#8b5cf6"
                shape="circle"
                size="l"
              ></eamx-avatar>
              <eamx-avatar
                label="B"
                color="#f59e0b"
                shape="circle"
                size="l"
              ></eamx-avatar>
              <eamx-avatar
                label="C"
                color="#ec4899"
                shape="circle"
                size="l"
              ></eamx-avatar>
            </eamx-avatar-group>
          </div>

          <div class="size-example">
            <h4>Extra Large (xl)</h4>
            <eamx-avatar-group>
              <eamx-avatar
                label="A"
                color="#8b5cf6"
                shape="circle"
                size="xl"
              ></eamx-avatar>
              <eamx-avatar
                label="B"
                color="#f59e0b"
                shape="circle"
                size="xl"
              ></eamx-avatar>
              <eamx-avatar
                label="C"
                color="#ec4899"
                shape="circle"
                size="xl"
              ></eamx-avatar>
            </eamx-avatar-group>
          </div>
        </div>
      </section>

      <section class="demo-section">
        <h3>With Icons</h3>
        <eamx-avatar-group>
          <eamx-avatar
            icon="pi pi-user"
            color="#6366f1"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            icon="pi pi-users"
            color="#8b5cf6"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            icon="pi pi-cog"
            color="#a855f7"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            icon="pi pi-heart"
            color="#d946ef"
            shape="circle"
            size="m"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

      <section class="demo-section">
        <h3>Square Avatars</h3>
        <eamx-avatar-group>
          <eamx-avatar
            label="JS"
            color="#f7df1e"
            shape="square"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="TS"
            color="#3178c6"
            shape="square"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="NG"
            color="#dd0031"
            shape="square"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="RX"
            color="#b7178c"
            shape="square"
            size="m"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

      <section class="demo-section">
        <h3>Mixed Content</h3>
        <eamx-avatar-group>
          <eamx-avatar
            label="JD"
            color="#3b82f6"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            icon="pi pi-user"
            color="#10b981"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            label="SM"
            color="#f59e0b"
            shape="circle"
            size="m"
          ></eamx-avatar>
          <eamx-avatar
            icon="pi pi-plus"
            color="#6b7280"
            shape="circle"
            size="m"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

      <section class="demo-section">
        <h3>Custom Styling</h3>
        <eamx-avatar-group
          styleClass="custom-group"
          [style]="{ margin: '20px 0' }"
        >
          <eamx-avatar
            label="A"
            color="#ff6b6b"
            shape="circle"
            size="l"
          ></eamx-avatar>
          <eamx-avatar
            label="B"
            color="#4ecdc4"
            shape="circle"
            size="l"
          ></eamx-avatar>
          <eamx-avatar
            label="C"
            color="#45b7d1"
            shape="circle"
            size="l"
          ></eamx-avatar>
          <eamx-avatar
            label="D"
            color="#96ceb4"
            shape="circle"
            size="l"
          ></eamx-avatar>
          <eamx-avatar
            label="E"
            color="#feca57"
            shape="circle"
            size="l"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

      <section class="demo-section">
        <h3>Many Avatars</h3>
        <eamx-avatar-group>
          <eamx-avatar
            label="1"
            color="#ef4444"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="2"
            color="#f97316"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="3"
            color="#eab308"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="4"
            color="#22c55e"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="5"
            color="#06b6d4"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="6"
            color="#3b82f6"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="7"
            color="#8b5cf6"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="8"
            color="#ec4899"
            shape="circle"
            size="s"
          ></eamx-avatar>
          <eamx-avatar
            label="+"
            color="#6b7280"
            shape="circle"
            size="s"
          ></eamx-avatar>
        </eamx-avatar-group>
      </section>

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
export class AvatarGroup {}
