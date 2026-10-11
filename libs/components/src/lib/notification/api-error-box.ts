import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ApiErrorBase } from './api-error-base';
import { NotificationBox } from './notification-box';

@Component({
  selector: 'vx-api-error-box',
  imports: [NotificationBox],
  template: `
    @if (error(); as error) {
      <vx-notification-box type="error">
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
      </vx-notification-box>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ApiErrorBox extends ApiErrorBase {}
