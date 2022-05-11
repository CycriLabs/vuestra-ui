import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { AttributeListModule } from '@eam-js/components/attribute-list';
import { SkeletonModule } from '@eam-js/components/skeleton';
import { IssueDetailsComponent } from './issue-details.component';

@NgModule({
  imports: [CommonModule, MatCardModule, AttributeListModule, SkeletonModule],
  declarations: [IssueDetailsComponent],
  exports: [IssueDetailsComponent],
})
export class IssueDetailsModule {}
