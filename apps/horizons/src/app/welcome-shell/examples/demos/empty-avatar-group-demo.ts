import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { AvatarGroup } from '@eam-js/components/avatar-group';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';

@Component({
  selector: 'empty-avatar-group-demo',
  imports: [AvatarGroup, Avatar, Button, EmptyState, Icon],
  template: `
    <vx-empty-state
      class="rounded-lg border border-dashed"
      justify="center"
      size="large"
    >
      <div slot="media">
        <vx-avatar-group>
          <vx-avatar color="#3b82f6" label="John Doe" shape="circle" />
          <vx-avatar color="#ef4444" label="Jane Smith" shape="circle" />
          <vx-avatar color="#10b981" label="Bob Wilson" shape="circle" />
        </vx-avatar-group>
      </div>

      <div slot="headline">
        <h2 class="font-bold">No Team Members</h2>
      </div>

      <div slot="text">
        <p class="vx-text-muted-sm">
          Invite your team to collaborate on this project.
        </p>
      </div>

      <div slot="actions">
        <button size="sm" vx-button>
          <vx-icon>add</vx-icon>
          Invite Members
        </button>
      </div>
    </vx-empty-state>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyAvatarGroupDemo {}
