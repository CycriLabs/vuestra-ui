import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { CardImports } from '@eam-js/components/card';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-dates',
  imports: [
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    ...CardImports,
    DateTimeDisplayComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <eamx-card>
        <eamx-card-header>
          <eamx-card-title>{{ t('dates') }}</eamx-card-title>
        </eamx-card-header>

        <eamx-card-content>
          <eamx-attribute-list>
            <eamx-attribute [key]="t('created')">
              <eamx-date-time [date]="issue().created" />
            </eamx-attribute>
            <eamx-attribute [key]="t('updated')">
              <eamx-date-time [date]="issue().updated" />
            </eamx-attribute>
            <eamx-attribute [key]="t('startDate')">
              <eamx-date-time [date]="issue().startDate" />
            </eamx-attribute>
            <eamx-attribute [key]="t('dueDate')">
              <eamx-date-time [date]="issue().dueDate" />
            </eamx-attribute>
          </eamx-attribute-list>
        </eamx-card-content>
      </eamx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDates {
  readonly issue = input.required<IssueDto>();
}
