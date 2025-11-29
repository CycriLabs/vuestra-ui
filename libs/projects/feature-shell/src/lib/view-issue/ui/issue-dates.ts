import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-dates',
  imports: [
    MatCardModule,
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    DateTimeDisplayComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ t('dates') }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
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
        </mat-card-content>
      </mat-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDates {
  readonly issue = input.required<IssueDto>();
}
