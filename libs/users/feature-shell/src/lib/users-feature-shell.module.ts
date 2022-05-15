import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuardService } from '@eam-js/auth/data-access';

const routes: Routes = [
  {
    path: 'profiles',
    loadChildren: () =>
      import('./view-profile/view-profile.module').then(
        m => m.ViewProfileModule
      ),
    canActivate: [AuthGuardService],
  },
  {
    path: '',
    redirectTo: 'profiles',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UsersFeatureShellModule {}
