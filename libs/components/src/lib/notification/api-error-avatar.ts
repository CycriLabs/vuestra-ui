import { Component } from '@angular/core';
import { Avatar } from '../avatar';
import { PopoverModule } from '../popover';
import { ApiErrorBase } from './api-error-base';
import { NotificationBox } from './notification-box';

@Component({
  selector: 'vx-api-error-avatar',
  imports: [Avatar, NotificationBox, PopoverModule],
  template: `
    @if (error(); as error) {
      <vx-avatar
        color="red"
        label="E"
        shape="circle"
        [vxPopoverTriggerFor]="errorPopover"
      />

      <ng-template #errorPopover>
        <vx-notification-box type="error">
          <div>{{ error.message }}</div>
          @if (error.details.length > 0) {
            <div class="mt-2">
              <strong>Details:</strong>
              <ul>
                @for (detail of error.details; track $index) {
                  <li>
                    @if (detail.code) {
                      {{ detail.code }}:
                    }
                    {{ detail.message }}
                  </li>
                }
              </ul>
            </div>
          }
        </vx-notification-box>
      </ng-template>
    }
  `,
})
export class ApiErrorAvatar extends ApiErrorBase {}
