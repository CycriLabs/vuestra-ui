import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { NotificationBox } from '@vuestra/components/notification';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Tells that a sign-in failed and lets the user start the next one. */
@Component({
  selector: 'sign-in-failed',
  imports: [Button, NotificationBox, TranslocoDirective],
  template: `
    <vx-notification-box
      *transloco="let t; prefix: 'signInFailed'"
      type="error"
    >
      <div class="flex flex-wrap items-center gap-3">
        <span class="grow">{{ t('message') }}</span>
        <button size="sm" variant="outline" vx-button (click)="retry()">
          {{ t('retry') }}
        </button>
      </div>
    </vx-notification-box>
  `,
  host: { class: 'block' },
})
export class SignInFailed {
  private readonly authService = inject(AuthService);

  protected retry() {
    this.authService.signIn();
  }
}
