import { Component, computed, input, output } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  IssueDto,
  IssuePriority,
  IssueType,
  IssueTypeMapping,
  UpdateIssueDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import {
  IssuePriorityPicker,
  IssueStatePicker,
  IssueTypePicker,
} from '@vuestra/projects/shared';

@Component({
  selector: 'issue-details',
  imports: [
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    CardImports,
    IssuePriorityPicker,
    IssueTypePicker,
    IssueStatePicker,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('details') }}</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <vx-attribute-list>
            <vx-attribute [key]="t('priority')">
              <issue-priority-picker
                [priority]="issue().priority"
                (selected)="onPriorityUpdate($event)"
              />
            </vx-attribute>

            <vx-attribute [key]="t('type')">
              <issue-type-picker
                [type]="issue().type"
                (selected)="onTypeUpdate($event)"
              />
            </vx-attribute>

            <vx-attribute [key]="t('state')">
              <issue-state-picker
                [state]="issue().workflowState"
                [stateId]="issue().workflowStateId"
                [workflow]="workflow()"
                (selected)="onStateUpdate($event)"
              />
            </vx-attribute>
          </vx-attribute-list>
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
})
export class IssueDetails {
  readonly issue = input.required<IssueDto>();
  readonly workflow = input<WorkflowDto>();

  readonly update = output<UpdateIssueDto>();

  readonly type = computed(() => IssueTypeMapping[this.issue().type] || '');

  onPriorityUpdate(priority: IssuePriority) {
    this.update.emit({ priority });
  }

  onTypeUpdate(type: IssueType) {
    this.update.emit({ type });
  }

  onStateUpdate(workflowStateId: string) {
    this.update.emit({ workflowStateId });
  }
}
