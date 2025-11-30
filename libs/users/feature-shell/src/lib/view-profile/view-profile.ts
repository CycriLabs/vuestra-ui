import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { Button } from '@eam-js/components/button';
import { HeadingModule } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { AuthService } from '@eam-js/core/auth';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonsRepository } from '@eam-js/persons/data-access';
import { PersonAvatar } from '@eam-js/persons/shared';
import { UsersRepository } from '@eam-js/users/data-access';

@Component({
  selector: 'view-profile',
  imports: [
    TranslocoDirective,
    BreadcrumbComponent,
    Button,
    HeadingModule,
    PersonAvatar,
    NotificationComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.profile'">
      <eamx-heading>
        <eamx-heading-title>{{ t('viewProfile') }}</eamx-heading-title>
        <eamx-breadcrumb />
      </eamx-heading>

      <div class="flex p-3">
        @if (user.isError()) {
          <eamx-notification type="error">
            <div class="flex flex-col gap-3">
              <span>{{ t('userError') }}</span>

              <button
                eamx-button
                variant="destructive"
                (click)="onCreatePerson()"
              >
                {{ t('createPerson') }}
              </button>
            </div>
          </eamx-notification>
        } @else if (user.isSuccess()) {
          <person-avatar showInfo [person]="user.data()" />
        }
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
