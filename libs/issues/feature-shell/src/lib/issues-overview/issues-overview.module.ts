import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbModule } from '@eam-js/components/breadcrumb';
import { ConfirmationDialogModule } from '@eam-js/components/confirmation-dialog';
import { DataGridModule } from '@eam-js/components/data-grid';
import { HeadingModule } from '@eam-js/components/heading';
import { PopoverModule } from '@eam-js/components/popover';
import { ToastModule } from '@eam-js/components/toast';
import { IssuesOverviewComponent } from './issues-overview.component';

@NgModule({
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    BreadcrumbModule,
    ConfirmationDialogModule,
    DataGridModule,
    HeadingModule,
    PopoverModule,
    ToastModule,
  ],
  declarations: [IssuesOverviewComponent],
})
export class IssuesOverviewModule {}
