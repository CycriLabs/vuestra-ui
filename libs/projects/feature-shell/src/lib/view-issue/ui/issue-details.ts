import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { CardImports } from '@eam-js/components/card';
import { InteractiveEditor } from '@eam-js/components/text-editor';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  IssueDto,
  IssuePriority,
  IssueType,
  IssueTypeMapping,
  UpdateIssueDto,
} from '@eam-js/projects/api';
import { IssuePriorityPicker, IssueTypePicker } from '@eam-js/projects/shared';

@Component({
  selector: 'issue-details',
  imports: [
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    CardImports,
    InteractiveEditor,
    IssuePriorityPicker,
    IssueTypePicker,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('details') }}</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <vx-attribute-list class="w-1/2">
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
              <span>{{ issue().workflowState?.name }}</span>
            </vx-attribute>

            <vx-attribute [key]="t('title')">
              <span>{{ issue().title }}</span>
            </vx-attribute>
          </vx-attribute-list>

          <vx-interactive-editor
            [content]="issue().description || ''"
            (edited)="onDescriptionUpdate($event)"
          />
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetails {
  readonly issue = input.required<IssueDto>();

  readonly update = output<UpdateIssueDto>();

  readonly type = computed(() => IssueTypeMapping[this.issue().type] || '');

  onDescriptionUpdate(description: string) {
    this.update.emit({ description });
  }

  onPriorityUpdate(priority: IssuePriority) {
    this.update.emit({ priority });
  }

  onTypeUpdate(type: IssueType) {
    this.update.emit({ type });
  }
}
