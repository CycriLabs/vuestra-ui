import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  NotificationBox,
  NotificationType,
} from '@vuestra/components/notification';
import { DemoComponents } from '../../../../components/demo-components';

interface NotificationOptions {
  type: NotificationType;
  message: string;
}

@Component({
  imports: [FormField, DemoComponents, NotificationBox, Button],
  template: `
    <demo-container>
      <demo-title>Notification Box Component</demo-title>
      <demo-description>
        The <code>vx-notification-box</code> component is used to display
        inline, contextual messages (info, success, warning, error) with a
        matching icon and background.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex flex-col gap-3">
          <vx-notification-box>
            This is an informational notification (default).
          </vx-notification-box>

          <vx-notification-box type="error">
            Something went wrong while saving.
          </vx-notification-box>
        </div>
      </demo-section>

      <demo-section id="types" title="Types">
        <div class="flex flex-col gap-3">
          <vx-notification-box type="info">
            Info notifications are used for helpful context.
          </vx-notification-box>

          <vx-notification-box type="success">
            Success notifications confirm an action completed.
          </vx-notification-box>

          <vx-notification-box type="warning">
            Warning notifications indicate potential issues.
          </vx-notification-box>

          <vx-notification-box type="error">
            Error notifications indicate something failed.
          </vx-notification-box>
        </div>
      </demo-section>

      <demo-section id="rich-content" title="Rich Content">
        <vx-notification-box type="warning">
          <div class="flex flex-col gap-3">
            <div>
              Your changes are not saved yet. Please review the following:
            </div>
            <ul class="list-disc pl-6">
              <li>Missing required fields</li>
              <li>Invalid date range</li>
            </ul>

            <div class="flex gap-2">
              <button type="button" variant="secondary" vxButton>Review</button>
              <button type="button" variant="outline" vxButton>Dismiss</button>
            </div>
          </div>
        </vx-notification-box>
      </demo-section>

      <demo-section id="playground" title="Playground">
        <vx-notification-box [type]="optionsModel().type">
          {{ optionsModel().message }}
        </vx-notification-box>

        <ng-template demo-controls>
          <form class="flex flex-col gap-3">
            <label>
              Type:
              <select [formField]="options.type">
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </label>

            <label>
              Message:
              <input type="text" [formField]="options.message" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>type</code>: 'info' | 'success' | 'warning' | 'error' - Sets
            the visual style and icon. Defaults to <code>'info'</code>.
          </li>
          <li>
            Content: projected via <code>&lt;ng-content /&gt;</code>; can be
            plain text or richer HTML (e.g. lists, links, buttons).
          </li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>notificationBox</code>):
          <code>--notification-box-radius</code>,
          <code>--notification-box-padding</code>, and per type
          (<code>info</code>, <code>success</code>, <code>warning</code>,
          <code>error</code>) a background, foreground and border, e.g.
          <code>--notification-box-info-background</code>. In dark mode the
          types use a faint tint of their color.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class NotificationDocs {
  readonly optionsModel = signal<NotificationOptions>({
    type: 'info',
    message: 'This is a notification message.',
  });
  readonly options = form(this.optionsModel);
}
