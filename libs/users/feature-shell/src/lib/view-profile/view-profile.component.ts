import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { LetDirective } from '@ngrx/component';
import { ViewProfileStore } from './view-profile.store';
@Component({
  standalone: true,
  imports: [
    LetDirective,
    BreadcrumbComponent,
    HeadingModule,
    UserAvatarInfoComponent,
  ],
  selector: 'view-profile',
  templateUrl: './view-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProfileStore],
})
export class ViewProfileComponent {
  #store = inject(ViewProfileStore);

  user$ = this.#store.user$;
}
