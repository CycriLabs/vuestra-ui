import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { IssueDto, IssueTypeNames } from '@eam-js/projects/api';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    AttributeComponent,
    AttributeListComponent,
    SkeletonDirective,
  ],
  selector: 'issue-details',
  templateUrl: './issue-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetailsComponent {
  @Input({ required: true }) issue: IssueDto | null = null;
  @Input({ transform: booleanAttribute }) loading = false;

  get type() {
    return this.issue?.type ? IssueTypeNames[this.issue.type] || '' : '';
  }
}
