import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SelectModule } from '@eam-js/components/select';
import { ThemesFormComponent } from './themes-form.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    SelectModule,
  ],
  declarations: [ThemesFormComponent],
  exports: [ThemesFormComponent],
})
export class ThemesFormModule {}
