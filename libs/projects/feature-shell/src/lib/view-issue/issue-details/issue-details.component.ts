import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { IssueDto, IssueTypeNames } from '@eam-js/projects/api';

@Component({
  imports: [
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
  issue = input.required<IssueDto | null>();
  loading = input(false, { transform: booleanAttribute });

  type = computed(() =>
    this.issue()?.type ? IssueTypeNames[this.issue()!.type] || '' : ''
  );
}
