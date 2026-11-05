import { Component, computed, input, output } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { InteractiveInput } from '@vuestra/components/interactive-input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto, MilestoneDto } from '@vuestra/projects/api';
import { MilestonePicker } from '@vuestra/projects/shared';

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
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('dates') }}</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <vx-attribute-list>
            <vx-attribute [key]="t('created')">
              <vx-date-time [date]="issue().created" />
            </vx-attribute>
            <vx-attribute [key]="t('updated')">
              <vx-date-time [date]="issue().updated" />
            </vx-attribute>
            <vx-attribute [key]="t('startDate')">
              <vx-interactive-datepicker
                [value]="startDate()"
                (valueChange)="onStartDateChange($event)"
              />
            </vx-attribute>
            <vx-attribute [key]="t('dueDate')">
              <vx-interactive-datepicker
                [value]="dueDate()"
                (valueChange)="onDueDateChange($event)"
              />
            </vx-attribute>
            <vx-attribute [key]="t('estimation')">
              <vx-interactive-input
                type="number"
                [ariaLabel]="t('estimation')"
                [value]="issue().estimation"
                (valueChange)="onEstimationUpdate($event)"
              />
            </vx-attribute>
            <vx-attribute [key]="t('milestone')">
              <milestone-picker
                [emptyLabel]="t('noMilestone')"
                [milestone]="issue().milestone"
                [placeholder]="t('selectMilestone')"
                [projectSlug]="issue().project.slug"
                (selected)="onMilestoneUpdate($event)"
              />
            </vx-attribute>
          </vx-attribute-list>
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
})
export class IssueDates {
  readonly issue = input.required<IssueDto>();

  protected readonly startDate = computed(() => toDate(this.issue().startDate));
  protected readonly dueDate = computed(() => toDate(this.issue().dueDate));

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

/** The ISO date of the API as a `Date`, `null` if missing or invalid. */
function toDate(value: string | undefined): Date | null {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}
