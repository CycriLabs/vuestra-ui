import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuardService } from '@eam-js/auth/data-access';

const routes: Routes = [
  {
    path: 'profile',
    loadChildren: () =>
      import('./view-profile/view-profile.module').then(
        m => m.ViewProfileModule
      ),
    canActivate: [AuthGuardService],
  },
  {
    path: '',
    redirectTo: 'profile',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UsersFeatureShellModule {}
