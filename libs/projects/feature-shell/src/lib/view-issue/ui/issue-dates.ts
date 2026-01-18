import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { CardImports } from '@eam-js/components/card';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { InteractiveDatepicker } from '@eam-js/components/interactive-datepicker';
import { InteractiveInput } from '@eam-js/components/interactive-input';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto, MilestoneDto } from '@eam-js/projects/api';
import { MilestonePicker } from '@eam-js/projects/shared';

@Component({
  selector: 'issue-dates',
  imports: [
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    CardImports,
    InteractiveDatepicker,
    InteractiveInput,
    DateTimeDisplayComponent,
    MilestonePicker,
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
              <eamx-interactive-datepicker
                [date]="issue().startDate"
                (dateChange)="onStartDateChange($event)"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('dueDate')">
              <eamx-interactive-datepicker
                [date]="issue().dueDate"
                (dateChange)="onDueDateChange($event)"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('estimation')">
              <eamx-interactive-input
                type="number"
                [value]="issue().estimation"
                (valueChange)="onEstimationUpdate($event)"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('milestone')">
              <milestone-picker
                [emptyLabel]="t('noMilestone')"
                [milestone]="issue().milestone"
                [placeholder]="t('selectMilestone')"
                [projectSlug]="issue().project.slug"
                (selected)="onMilestoneUpdate($event)"
              />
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

  readonly updateStartDate = output<Date | null>();
  readonly updateDueDate = output<Date | null>();
  readonly updateMilestone = output<string | undefined>();
  readonly updateEstimation = output<number | undefined>();

  onStartDateChange(date: Date | null) {
    this.updateStartDate.emit(date);
  }

  onDueDateChange(date: Date | null) {
    this.updateDueDate.emit(date);
  }

  onMilestoneUpdate(milestone: MilestoneDto | undefined) {
    this.updateMilestone.emit(milestone?.id);
  }

  onEstimationUpdate(estimation: string | number | undefined) {
    if (estimation === undefined || estimation === '') {
      return;
    }

    this.updateEstimation.emit(Number(estimation));
  }
}
