import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IssuesDataAccessModule } from '@eam-js/issues/data-access';
import { IssuesOverviewComponent } from './issues-overview/issues-overview.component';
import { IssuesOverviewModule } from './issues-overview/issues-overview.module';
import { ViewIssueComponent } from './view-issue/view-issue.component';
import { ViewIssueModule } from './view-issue/view-issue.module';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        component: IssuesOverviewComponent,
        data: { label: 'Overview' },
      },
      {
        path: ':id',
        component: ViewIssueComponent,
        data: { label: 'View' },
      },
      {
        path: '**',
        redirectTo: '',
      },
    ]),
    IssuesDataAccessModule,
    IssuesOverviewModule,
    ViewIssueModule,
  ],
})
export class IssuesFeatureShellModule {}
