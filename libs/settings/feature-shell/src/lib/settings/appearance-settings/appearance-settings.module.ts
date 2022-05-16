import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppearanceSettingsComponent } from './appearance-settings.component';
import { ThemesFormModule } from './themes-form/themes-form.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '',
        component: AppearanceSettingsComponent,
        pathMatch: 'full',
      },
    ]),
    ThemesFormModule,
  ],
  declarations: [AppearanceSettingsComponent],
})
export class AppearanceSettingsModule {}
