import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ApiErrorBase } from './api-error-base';
import { NotificationComponent } from './notification.component';

@Component({
  selector: 'eamx-api-error-box',
  imports: [NotificationComponent],
  template: `
    @if (error(); as error) {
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
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block' },
})
export class ApiErrorBox extends ApiErrorBase {}
