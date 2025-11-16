import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { injectQuery } from '@eam-js/core/http';
import { PersonAvatar } from '@eam-js/persons/shared';
import { UsersRepository } from '@eam-js/users/data-access';

@Component({
  selector: 'view-profile',
  imports: [BreadcrumbComponent, HeadingModule, PersonAvatar],
  template: `<eamx-heading>
      <eamx-heading-title>Profile</eamx-heading-title>
      <eamx-breadcrumb />
    </eamx-heading>

    @if (user.isSuccess()) {
      <div class="d-flex p-3">
        <person-avatar showInfo [person]="user.data()" />
      </div>
    } `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewProfile {
  private readonly repository = inject(UsersRepository);

  readonly user = injectQuery(() => this.repository.user());
}
