import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Avatar } from '../avatar';
import { PopoverModule } from '../popover';
import { ApiErrorBase } from './api-error-base';
import { NotificationBox } from './notification-box';

@Component({
  selector: 'eamx-api-error-avatar',
  imports: [Avatar, NotificationBox, PopoverModule],
  template: `
    @if (error(); as error) {
      <eamx-avatar
        color="red"
        label="E"
        shape="circle"
        [eamxPopoverTriggerFor]="errorPopover"
      />

      <ng-template #errorPopover>
        <eamx-notification-box type="error">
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
        </eamx-notification-box>
      </ng-template>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiErrorAvatar extends ApiErrorBase {}
