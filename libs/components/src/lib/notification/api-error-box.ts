import { Component } from '@angular/core';
import { ApiErrorBase } from './api-error-base';
import { NotificationBox } from './notification-box';

@Component({
  selector: 'vx-api-error-box',
  imports: [NotificationBox],
  template: `
    @if (error(); as error) {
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
    }
  `,
  host: { class: 'block' },
})
export class ApiErrorBox extends ApiErrorBase {}
