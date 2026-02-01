import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { AvatarGroup } from '@eam-js/components/avatar-group';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'avatar-group',
  imports: [DemoComponents, Avatar, AvatarGroup],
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
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupDocs {}
