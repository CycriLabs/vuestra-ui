import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { RouterModule } from '@angular/router';
import { ToastModule } from '@eam-js/components/toast';
import { AvatarUploadFormModule } from './avatar-upload-form/avatar-upload-form.module';
import { PublicProfileFormModule } from './public-profile-form/public-profile-form.module';
import { PublicProfileSettingsComponent } from './public-profile-settings.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '',
        component: PublicProfileSettingsComponent,
        pathMatch: 'full',
      },
    ]),
    MatDividerModule,
    ToastModule,
    PublicProfileFormModule,
    AvatarUploadFormModule,
  ],
  declarations: [PublicProfileSettingsComponent],
})
export class PublicProfileSettingsModule {}
