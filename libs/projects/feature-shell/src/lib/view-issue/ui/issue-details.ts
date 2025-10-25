import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto, IssueTypeMapping } from '@eam-js/projects/api';
import { IssuePriorityTag, IssueTypeIcon } from '@eam-js/projects/ui';

@Component({
  selector: 'issue-details',
  imports: [
    MatCardModule,
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    IssuePriorityTag,
    IssueTypeIcon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ t('details') }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <eamx-attribute-list class="w-50">
            <eamx-attribute [key]="t('priority')">
              <issue-priority-tag [priority]="issue().priority" />
            </eamx-attribute>

            <eamx-attribute [key]="t('type')">
              <span>
                <issue-type-icon [type]="issue().type" />
              </span>
            </eamx-attribute>

            <eamx-attribute [key]="t('title')">
              <span>{{ issue().title }}</span>
            </eamx-attribute>
          </eamx-attribute-list>

          <div [innerHTML]="issue().description"></div>
        </mat-card-content>
      </mat-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetails {
  readonly issue = input.required<IssueDto>();

  readonly type = computed(() => IssueTypeMapping[this.issue().type] || '');
}
