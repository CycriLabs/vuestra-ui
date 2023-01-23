import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { UserAvatarComponent } from '@eam-js/users/ui';
import { AvatarUploadDialogModule } from '../avatar-upload-dialog/avatar-upload-dialog.module';
import { AvatarUploadComponent } from './avatar-upload.component';

@NgModule({
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    UserAvatarComponent,
    AvatarUploadDialogModule,
  ],
  declarations: [AvatarUploadComponent],
  exports: [AvatarUploadComponent],
})
export class AvatarUploadModule {}
