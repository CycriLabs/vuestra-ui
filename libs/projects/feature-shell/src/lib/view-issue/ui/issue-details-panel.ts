import { Component, computed, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { InteractiveInput } from '@vuestra/components/interactive-input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonDto } from '@vuestra/persons/api';
import { PersonAvatarLazy, PersonPicker } from '@vuestra/persons/shared';
import {
  IssueDto,
  IssuePriority,
  IssueType,
  MilestoneDto,
  UpdateIssueDto,
  WorkflowDto,
} from '@vuestra/projects/api';
import {
  IssuePriorityPicker,
  IssueStatePicker,
  IssueTypePicker,
  MilestonePicker,
} from '@vuestra/projects/shared';
import { formatEstimation } from '@vuestra/projects/ui';

/**
 * The details of an issue as one list with a fixed label column: state,
 * priority, type, people, milestone, the sprint (read-only), dates, estimate
 * and logged time. Changes are emitted as updates of the issue.
 */
@Component({
  selector: 'issue-details-panel',
  imports: [
    TranslocoDirective,
    Button,
    InteractiveDatepicker,
    InteractiveInput,
    PersonAvatarLazy,
    PersonPicker,
    IssuePriorityPicker,
    IssueStatePicker,
    IssueTypePicker,
    MilestonePicker,
  ],
  template: `
    <section
      *transloco="let t; prefix: 'projects.secViewIssue'"
      class="bg-card text-card-foreground rounded-(--card-radius) border shadow-(--card-shadow)"
      [attr.aria-label]="t('details')"
    >
      <h2 class="border-b px-4 py-3 text-base font-semibold">
        {{ t('details') }}
      </h2>
      <dl
        class="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 text-sm"
      >
        <dt class="text-muted-foreground">{{ t('state') }}</dt>
        <dd>
          <issue-state-picker
            [state]="issue().workflowState"
            [stateId]="issue().workflowStateId"
            [workflow]="workflow()"
            (selected)="update.emit({ workflowStateId: $event })"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('priority') }}</dt>
        <dd>
          <issue-priority-picker
            [priority]="issue().priority"
            (selected)="onPriority($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('type') }}</dt>
        <dd>
          <issue-type-picker
            [type]="issue().type"
            (selected)="onType($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('assignee') }}</dt>
        <dd>
          <person-picker
            showInfo="true"
            [personId]="issue().assignee"
            (selected)="onAssignee($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('creator') }}</dt>
        <dd>
          <person-avatar-lazy
            cardTrigger="hover"
            showInfo="true"
            [personId]="issue().creator"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('milestone') }}</dt>
        <dd>
          <milestone-picker
            [emptyLabel]="t('noMilestone')"
            [milestone]="issue().milestone"
            [placeholder]="t('selectMilestone')"
            [projectSlug]="issue().project.slug"
            (selected)="onMilestone($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('sprint') }}</dt>
        <dd [class.text-muted-foreground]="!sprintName()">
          {{ sprintName() || t('noSprint') }}
        </dd>

        <dt class="text-muted-foreground">{{ t('startDate') }}</dt>
        <dd>
          <vx-interactive-datepicker
            [value]="startDate()"
            (valueChange)="onStartDate($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('dueDate') }}</dt>
        <dd>
          <vx-interactive-datepicker
            [value]="dueDate()"
            (valueChange)="onDueDate($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('estimate') }}</dt>
        <dd>
          <vx-interactive-input
            type="number"
            [ariaLabel]="t('estimation')"
            [value]="issue().estimation"
            (valueChange)="onEstimation($event)"
          />
        </dd>

        <dt class="text-muted-foreground">{{ t('timeLogged') }}</dt>
        <dd class="flex items-center gap-2">
          <span class="tabular-nums">{{ logged() }}</span>
          <button
            class="ms-auto"
            size="sm"
            variant="none"
            vx-button
            (click)="addTimeLog.emit()"
          >
            {{ t('addTimeLog') }}
          </button>
        </dd>
      </dl>
    </section>
  `,
})
export class IssueDetailsPanel {
  readonly issue = input.required<IssueDto>();
  readonly workflow = input<WorkflowDto>();
  /** Name of the sprint of the issue, if it is in one. */
  readonly sprintName = input<string>();
  /** Minutes logged on the issue. */
  readonly loggedMinutes = input(0);

  /** Changes of the state, priority, type, milestone, dates or estimate. */
  readonly update = output<UpdateIssueDto>();
  /** ID of the new assignee, empty to unassign. */
  readonly updateAssignee = output<string>();
  readonly addTimeLog = output<void>();

  protected readonly startDate = computed(() => toDate(this.issue().startDate));
  protected readonly dueDate = computed(() => toDate(this.issue().dueDate));
  protected readonly logged = computed(() =>
    formatEstimation(this.loggedMinutes())
  );

  protected onPriority(priority: IssuePriority) {
    this.update.emit({ priority });
  }

  protected onType(type: IssueType) {
    this.update.emit({ type });
  }

  protected onAssignee(person: PersonDto | undefined) {
    this.updateAssignee.emit(person ? person.id : '');
  }

  protected onMilestone(milestone: MilestoneDto | undefined) {
    this.update.emit({ milestoneId: milestone?.id });
  }

  protected onStartDate(date: Date | null) {
    this.update.emit({ startDate: date ? date.toISOString() : null });
  }

  protected onDueDate(date: Date | null) {
    this.update.emit({ dueDate: date ? date.toISOString() : null });
  }

  protected onEstimation(estimation: string | number | undefined) {
    if (estimation === undefined || estimation === '') {
      return;
    }
    this.update.emit({ estimation: Number(estimation) });
  }
}

/** The ISO date of the API as a `Date`, `null` if missing or invalid. */
function toDate(value: string | undefined): Date | null {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}
