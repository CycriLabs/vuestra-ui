import { Component, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { NotificationBox } from '@vuestra/components/notification';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Tells that the session could not be ended and offers to try it again. */
@Component({
  selector: 'sign-out-incomplete',
  imports: [Button, NotificationBox, TranslocoDirective],
  template: `
    <vx-notification-box
      *transloco="let t; prefix: 'signOutIncomplete'"
      type="error"
    >
      <div class="flex flex-wrap items-center gap-3">
        <span class="grow">{{ t('message') }}</span>
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="trying()"
          (click)="retry()"
        >
          {{ t('retry') }}
        </button>
      </div>
    </vx-notification-box>
  `,
  host: { class: 'block' },
})
export class SignOutIncomplete {
  private readonly authService = inject(AuthService);

  protected readonly trying = signal(false);

  protected async retry() {
    this.trying.set(true);
    await this.authService.completeSignOut();
    this.trying.set(false);
  }
}
