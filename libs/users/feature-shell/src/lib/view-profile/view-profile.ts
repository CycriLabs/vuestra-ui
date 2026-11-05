import { Component, inject } from '@angular/core';
import { BreadcrumbComponent } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { HeadingModule } from '@vuestra/components/heading';
import { NotificationBox } from '@vuestra/components/notification';
import { AuthService } from '@vuestra/core/auth';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { PersonAvatar } from '@vuestra/persons/shared';
import { UsersRepository } from '@vuestra/users/data-access';

@Component({
  selector: 'view-profile',
  imports: [
    TranslocoDirective,
    BreadcrumbComponent,
    Button,
    HeadingModule,
    PersonAvatar,
    NotificationBox,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.profile'">
      <vx-heading>
        <vx-heading-title>{{ t('viewProfile') }}</vx-heading-title>
        <vx-breadcrumb />
      </vx-heading>

      <div class="flex p-3">
        @if (user.isError()) {
          <vx-notification-box type="error">
            <div class="flex flex-col gap-3">
              <span>{{ t('userError') }}</span>

              <button
                variant="destructive"
                vx-button
                (click)="onCreatePerson()"
              >
                {{ t('createPerson') }}
              </button>
            </div>
          </vx-notification-box>
        } @else if (user.isSuccess()) {
          <person-avatar showInfo [person]="user.data()" />
        }
      </div>
    </ng-container>
  `,
})
export class ViewProfile {
  private readonly authService = inject(AuthService);
  private readonly repository = inject(UsersRepository);
  private readonly personsRepository = inject(PersonsRepository);

  protected readonly user = injectQuery(() => this.repository.user());

  private readonly createPersonMutation = injectMutation(() =>
    this.personsRepository.createPerson()
  );

  onCreatePerson() {
    const user = this.authService.user();
    if (!user) {
      return;
    }

    this.createPersonMutation.mutate(
      {
        payload: {
          personType: 'NATURAL',
          firstName: user.name || '',
          lastName: user.family_name || '',
          email: user.email || '',
        },
      },
      {
        onSuccess: () => {
          this.user.refetch();
        },
      }
    );
  }
}
