import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AvatarUploadDialogComponent } from './avatar-upload-dialog.component';

@NgModule({
  imports: [CommonModule, MatButtonModule, MatIconModule],
  declarations: [AvatarUploadDialogComponent],
  exports: [AvatarUploadDialogComponent],
})
export class AvatarUploadDialogModule {}
