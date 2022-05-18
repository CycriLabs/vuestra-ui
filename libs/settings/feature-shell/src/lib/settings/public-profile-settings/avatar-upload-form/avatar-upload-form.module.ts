import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AvatarModule } from '@eam-js/components/avatar';
import { AvatarUploadFormComponent } from './avatar-upload-form.component';

@NgModule({
  imports: [CommonModule, AvatarModule],
  declarations: [AvatarUploadFormComponent],
  exports: [AvatarUploadFormComponent],
})
export class AvatarUploadFormModule {}
