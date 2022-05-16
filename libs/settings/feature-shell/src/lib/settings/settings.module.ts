import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { UserAvatarInfoModule } from '@eam-js/users/ui';
import { ReactiveComponentModule } from '@ngrx/component';
import { SettingsMenuModule } from './settings-menu/settings-menu.module';
import { SettingsComponent } from './settings.component';

const routes = [
  {
    path: '',
    component: SettingsComponent,
    children: [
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
        redirectTo: 'appearance',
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
    ReactiveComponentModule,
    BreadcrumbModule,
    HeadingModule,
    UserAvatarInfoModule,
    SettingsMenuModule,
  ],
  declarations: [SettingsComponent],
})
export class SettingsModule {}
