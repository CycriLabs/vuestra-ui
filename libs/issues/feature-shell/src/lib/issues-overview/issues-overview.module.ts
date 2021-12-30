import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DataGridModule } from '@eam-js/components/data-grid';
import { IssuesOverviewComponent } from './issues-overview.component';

@NgModule({
  imports: [CommonModule, DataGridModule],
  declarations: [IssuesOverviewComponent],
})
export class IssuesOverviewModule {}
