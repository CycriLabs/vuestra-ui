import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { ViewProfileStore } from './view-profile.store';

@Component({
  selector: 'view-profile',
  imports: [BreadcrumbComponent, HeadingModule, UserAvatarInfoComponent],
  template: `<eamx-heading>
      <eamx-heading-title>Profile</eamx-heading-title>
      <eamx-breadcrumb />
    </eamx-heading>

    @if (user.isSuccess()) {
      <div class="d-flex p-3">
        <user-avatar-info [user]="user.data()" />
      </div>
    } `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProfileStore],
})
export class ViewProfileComponent {
  private readonly store = inject(ViewProfileStore);

  user = this.store.user;
}
