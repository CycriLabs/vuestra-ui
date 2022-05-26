import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { AvatarUploadDialogComponent } from './avatar-upload-dialog.component';

@NgModule({
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule],
  declarations: [AvatarUploadDialogComponent],
  exports: [AvatarUploadDialogComponent],
})
export class AvatarUploadDialogModule {}
