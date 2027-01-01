import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { NotificationBox } from '@vuestra/components/notification';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Tells that the session ended while the page was open. */
@Component({
  selector: 'session-ended',
  imports: [Button, NotificationBox, TranslocoDirective],
  template: `
    <vx-notification-box
      *transloco="let t; prefix: 'sessionEnded'"
      type="warning"
    >
      <div class="flex flex-wrap items-center gap-3">
        <span class="grow">{{ t('message') }}</span>
        <button size="sm" variant="outline" vx-button (click)="signIn()">
          {{ t('signIn') }}
        </button>
      </div>
    </vx-notification-box>
  `,
  host: { class: 'block' },
})
export class SessionEnded {
  private readonly authService = inject(AuthService);

  protected signIn() {
    this.authService.signIn();
  }
}
