import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IssuesDataAccessModule } from '@eam-js/issues/data-access';
import { IssuesOverviewComponent } from './issues-overview/issues-overview.component';
import { IssuesOverviewModule } from './issues-overview/issues-overview.module';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: 'view',
        component: IssuesOverviewComponent,
        data: { label: 'View' },
      },
      {
        path: '**',
        redirectTo: 'view',
      },
    ]),
    IssuesDataAccessModule,
    IssuesOverviewModule,
  ],
})
export class IssuesFeatureShellModule {}
