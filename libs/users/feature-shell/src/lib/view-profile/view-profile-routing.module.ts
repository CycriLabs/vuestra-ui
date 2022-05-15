import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataRoutes } from '@eam-js/core';
import { ViewProfileComponent } from './view-profile.component';

const routes: DataRoutes = [
  { path: ':id', component: ViewProfileComponent, data: { label: 'Profile' } },
  { path: '', component: ViewProfileComponent, data: { label: 'Profile' } },
];

@NgModule({
  imports: [CommonModule, RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ViewProfileRoutingModule {}
