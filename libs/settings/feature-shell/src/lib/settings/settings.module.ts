import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { SettingsComponent } from './settings.component';
import { ThemesFormModule } from './themes-form/themes-form.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    BreadcrumbModule,
    HeadingModule,
    ThemesFormModule,
  ],
  declarations: [SettingsComponent],
})
export class SettingsModule {}
