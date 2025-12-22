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
  IssuePriority,
  IssueDto,
  IssueTypeMapping,
  UpdateIssueDto,
} from '@eam-js/projects/api';
import { IssuePriorityPicker } from '@eam-js/projects/shared';
import { IssueTypeIcon } from '@eam-js/projects/ui';

@Component({
  selector: 'issue-details',
  imports: [
    TranslocoDirective,
    AttributeComponent,
    AttributeListComponent,
    CardImports,
    InteractiveEditor,
    IssuePriorityPicker,
    IssueTypeIcon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-card>
        <eamx-card-header>
          <eamx-card-title>{{ t('details') }}</eamx-card-title>
        </eamx-card-header>

        <eamx-card-content>
          <eamx-attribute-list class="w-1/2">
            <eamx-attribute [key]="t('priority')">
              <issue-priority-picker
                [priority]="issue().priority"
                (selected)="onPriorityUpdate($event)"
              />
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

          <eamx-interactive-editor
            [content]="issue().description"
            (edited)="onDescriptionUpdate($event)"
          />
        </eamx-card-content>
      </eamx-card>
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
}
