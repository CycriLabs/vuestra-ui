import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AvatarModule } from '@eam-js/components/avatar';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoModule } from '@eam-js/users/ui';
import { ReactiveComponentModule } from '@ngrx/component';
import { ViewProfileRoutingModule } from './view-profile-routing.module';
import { ViewProfileComponent } from './view-profile.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveComponentModule,
    AvatarModule,
    BreadcrumbModule,
    HeadingModule,
    UserAvatarInfoModule,
    ViewProfileRoutingModule,
  ],
  declarations: [ViewProfileComponent],
})
export class ViewProfileModule {}
