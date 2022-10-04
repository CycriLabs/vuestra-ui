import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule, Routes } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoModule } from '@eam-js/users/ui';
import { SettingsMenuModule } from './settings-menu/settings-menu.module';
import { SettingsComponent } from './settings.component';

const routes: Routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
      {
        path: 'public-profile',
        loadChildren: () =>
          import(
            './public-profile-settings/public-profile-settings.module'
          ).then(m => m.PublicProfileSettingsModule),
        data: { label: 'Public profile' },
      },
      {
        path: 'appearance',
        loadChildren: () =>
          import('./appearance-settings/appearance-settings.module').then(
            m => m.AppearanceSettingsModule
          ),
        data: { label: 'Apperance' },
      },
      {
        path: '',
        redirectTo: 'public-profile',
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatButtonModule,
    BreadcrumbModule,
    HeadingModule,
    UserAvatarInfoModule,
    SettingsMenuModule,
  ],
  declarations: [SettingsComponent],
})
export class SettingsModule {}
