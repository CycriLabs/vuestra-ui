import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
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
        title: 'Overview',
      },
      {
        path: ':id',
        component: ViewIssueComponent,
        title: 'View',
      },
      {
        path: '**',
        redirectTo: '',
      },
    ]),
    IssuesOverviewModule,
    ViewIssueModule,
  ],
})
export class IssuesFeatureShellModule {}
