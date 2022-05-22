import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AvatarModule } from '@eam-js/components/avatar';
import { AvatarUploadFormComponent } from './avatar-upload-form.component';

@NgModule({
  imports: [CommonModule, MatButtonModule, MatIconModule, AvatarModule],
  declarations: [AvatarUploadFormComponent],
  exports: [AvatarUploadFormComponent],
})
export class AvatarUploadFormModule {}
