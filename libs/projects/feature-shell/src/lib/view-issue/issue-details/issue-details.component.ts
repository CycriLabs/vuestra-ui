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
import { IssueDto, IssueTypeMapping } from '@eam-js/projects/api';
import { IssuePriorityComponent } from '@eam-js/projects/ui';

@Component({
  selector: 'issue-details',
  imports: [
    MatCardModule,
    AttributeComponent,
    AttributeListComponent,
    SkeletonDirective,
    IssuePriorityComponent,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Details</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <eamx-attribute-list class="w-50">
          <eamx-attribute key="Priority">
            <issue-priority
              *eamxSkeleton="loading()"
              [priority]="issue().priority"
            />
          </eamx-attribute>
          <eamx-attribute key="Type">
            <span *eamxSkeleton="loading()">{{ type() }}</span>
          </eamx-attribute>
          <eamx-attribute key="Name">
            <span *eamxSkeleton="loading()">{{ issue().title }}</span>
          </eamx-attribute>
        </eamx-attribute-list>
        <div
          *eamxSkeleton="loading(); width: 'rand'; repeat: 5; className: 'mb-1'"
          [innerHTML]="issue().description"
        ></div>
      </mat-card-content>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetailsComponent {
  readonly issue = input.required<IssueDto>();
  readonly loading = input(false, { transform: booleanAttribute });

  readonly type = computed(() => IssueTypeMapping[this.issue().type] || '');
}
