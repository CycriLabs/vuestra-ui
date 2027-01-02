import { Component, inject } from '@angular/core';
import { HeadingModule } from '@vuestra/components/heading';
import { NotificationBox } from '@vuestra/components/notification';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonAvatar } from '@vuestra/persons/shared';
import { UsersRepository } from '@vuestra/users/data-access';

@Component({
  selector: 'view-profile',
  imports: [TranslocoDirective, HeadingModule, PersonAvatar, NotificationBox],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.profile'">
      <vx-heading>
        <vx-heading-title>{{ t('viewProfile') }}</vx-heading-title>
      </vx-heading>

      <div class="flex px-7 py-6">
        @if (user.isError()) {
          <vx-notification-box type="error">
            {{ t('userError') }}
          </vx-notification-box>
        } @else if (user.isSuccess()) {
          <person-avatar showInfo [person]="user.data()" />
        }
      </div>
    </ng-container>
  `,
})
export class ViewProfile {
  private readonly repository = inject(UsersRepository);

  protected readonly user = injectQuery(() => this.repository.user());
}
