import { Component } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { AvatarGroup } from '@vuestra/components/avatar-group';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';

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
        <p class="text-muted-foreground text-sm">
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
})
export class EmptyAvatarGroupDemo {}
