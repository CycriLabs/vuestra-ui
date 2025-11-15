import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '../avatar';
import { PopoverModule } from '../popover';
import { ApiErrorBase } from './api-error-base';
import { NotificationComponent } from './notification.component';

@Component({
  selector: 'eamx-api-error-avatar',
  imports: [AvatarComponent, NotificationComponent, PopoverModule],
  template: `
    @if (error(); as error) {
      <eamx-avatar
        color="red"
        label="E"
        shape="circle"
        [eamxPopoverTriggerFor]="errorPopover"
      />

      <ng-template #errorPopover>
        <eamx-notification type="error">
          <div>{{ error.message }}</div>
          @if (error?.errors?.length > 0) {
            <div class="mt-2">
              <strong>Details:</strong>
              <ul>
                @for (detail of error.errors; track $index) {
                  <li>{{ detail.errorCode }}: {{ detail.detail }}</li>
                }
              </ul>
            </div>
          }
        </eamx-notification>
      </ng-template>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiErrorAvatar extends ApiErrorBase {}
