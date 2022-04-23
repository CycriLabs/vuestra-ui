import { NgModule } from '@angular/core';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { ViewIssueComponent } from './view-issue.component';

@NgModule({
  imports: [BreadcrumbModule, HeadingModule],
  exports: [ViewIssueComponent],
  declarations: [ViewIssueComponent],
})
export class ViewIssueModule {}
