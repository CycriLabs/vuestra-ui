import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ApiErrorBase } from './api-error-base';
import { NotificationBox } from './notification-box';

@Component({
  selector: 'eamx-api-error-box',
  imports: [NotificationBox],
  template: `
    @if (error(); as error) {
      <eamx-notification-box type="error">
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
      </eamx-notification-box>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ApiErrorBox extends ApiErrorBase {}
