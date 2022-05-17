import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { PublicProfileFormComponent } from './public-profile-form.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    LoadingButtonModule,
  ],
  declarations: [PublicProfileFormComponent],
  exports: [PublicProfileFormComponent],
})
export class PublicProfileFormComponentModule {}
