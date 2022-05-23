import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { UserAvatarModule } from '@eam-js/users/ui';
import { AvatarUploadDialogModule } from '../avatar-upload-dialog/avatar-upload-dialog.module';
import { AvatarUploadFormComponent } from './avatar-upload-form.component';

@NgModule({
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    UserAvatarModule,
    AvatarUploadDialogModule,
  ],
  declarations: [AvatarUploadFormComponent],
  exports: [AvatarUploadFormComponent],
})
export class AvatarUploadFormModule {}
