import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { LetDirective } from '@ngrx/component';
import { ViewProfileStore } from './view-profile.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    LetDirective,
    AvatarComponent,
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
  user$ = this.store.user$;

  constructor(private readonly store: ViewProfileStore) {}
}
