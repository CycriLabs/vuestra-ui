import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { InteractiveInput } from '@vuestra/components/interactive-input';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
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
import { formatEstimation, UnassignedAvatar } from '@vuestra/projects/ui';
import { format, isValid, parseISO, startOfDay } from 'date-fns';

/**
 * The details of an issue as one list with a fixed label column: state,
 * priority, type, people, milestone, the sprint (read-only), dates, estimate
 * and logged time. Changes are emitted as updates of the issue.
 */
@Component({
  selector: 'issue-details-panel',
  imports: [
    CardImports,
    Icon,
    TranslocoDirective,
    TranslocoPipe,
    Button,
    DateTimeDisplayComponent,
    InteractiveDatepicker,
    InteractiveInput,
    PersonAvatarLazy,
    PersonPicker,
    IssuePriorityPicker,
    IssueStatePicker,
    IssueTypePicker,
    MilestonePicker,
    UnassignedAvatar,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card-header>
        <vx-card-title>{{ t('details') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        <!-- each value is at least as high as a small button, so the rows are even -->
        <dl
          class="[&_dt]:text-muted-foreground grid grid-cols-[--spacing(24)_minmax(0,1fr)] items-center gap-x-3 gap-y-1 text-sm [&_dd]:flex [&_dd]:min-h-8 [&_dd]:min-w-0 [&_dd]:items-center"
        >
          <dt>{{ t('state') }}</dt>
          <dd>
            <issue-state-picker
              [readonly]="readonly()"
              [state]="issue().workflowState"
              [stateId]="issue().workflowStateId"
              [workflow]="workflow()"
              (selected)="update.emit({ workflowStateId: $event })"
            />
          </dd>

          <dt>{{ t('priority') }}</dt>
          <dd>
            <issue-priority-picker
              [priority]="issue().priority"
              [readonly]="readonly()"
              (selected)="onPriority($event)"
            />
          </dd>

          <dt>{{ t('type') }}</dt>
          <dd>
            <issue-type-picker
              [readonly]="readonly()"
              [type]="issue().type"
              (selected)="onType($event)"
            />
          </dd>

          <dt>{{ t('assignee') }}</dt>
          <dd>
            <person-picker
              showName
              [personId]="issue().assignee"
              [readonly]="readonly()"
              (selected)="onAssignee($event)"
            >
              <span
                class="text-muted-foreground flex items-center gap-2"
                personPickerEmpty
              >
                <unassigned-avatar />
                {{ 'projects.labels.unassigned' | transloco }}
              </span>
            </person-picker>
          </dd>

          <dt>{{ t('creator') }}</dt>
          <dd>
            <person-avatar-lazy
              cardTrigger="hover"
              showName
              [personId]="issue().creator"
            />
          </dd>

          <dt>{{ t('milestone') }}</dt>
          <dd>
            <milestone-picker
              [emptyLabel]="t('noMilestone')"
              [milestone]="issue().milestone"
              [placeholder]="t('selectMilestone')"
              [projectSlug]="issue().project.slug"
              [readonly]="readonly()"
              (selected)="onMilestone($event)"
            />
          </dd>

          <dt>{{ t('sprint') }}</dt>
          <dd [class.text-muted-foreground]="!sprintName()">
            {{ sprintName() || t('noSprint') }}
          </dd>

          <dt>{{ t('startDate') }}</dt>
          <dd>
            @if (!readonly()) {
              <vx-interactive-datepicker
                [placeholder]="t('selectDate')"
                [value]="startDate()"
                (valueChange)="onStartDate($event)"
              />
            } @else if (startDate(); as date) {
              <vx-date-time [date]="date" [options]="dateOptions" />
            } @else {
              <span class="text-muted-foreground">—</span>
            }
          </dd>

          <dt>{{ t('dueDate') }}</dt>
          <dd>
            @if (!readonly()) {
              <vx-interactive-datepicker
                [placeholder]="t('selectDate')"
                [value]="dueDate()"
                (valueChange)="onDueDate($event)"
              />
            } @else if (dueDate(); as date) {
              <vx-date-time [date]="date" [options]="dateOptions" />
            } @else {
              <span class="text-muted-foreground">—</span>
            }
          </dd>

          <dt>{{ t('estimate') }}</dt>
          <dd>
            <vx-interactive-input
              type="number"
              [ariaLabel]="t('estimation')"
              [format]="formatMinutes"
              [readonly]="readonly()"
              [value]="issue().estimation"
              (valueChange)="onEstimation($event)"
            />
          </dd>

          <dt>{{ t('timeLogged') }}</dt>
          <dd class="gap-2">
            <span class="tabular-nums">{{ logged() }}</span>
            @if (!readonly()) {
              <button
                size="sm"
                variant="none"
                vx-button
                (click)="addTimeLog.emit()"
              >
                <vx-icon size="s">add</vx-icon>
                {{ t('addTimeLog') }}
              </button>
            }
          </dd>
        </dl>
      </vx-card-content>
    </vx-card>
  `,
})
export class IssueDetailsPanel {
  readonly issue = input.required<IssueDto>();
  readonly workflow = input<WorkflowDto>();
  /** Name of the sprint of the issue, if it is in one. */
  readonly sprintName = input<string>();
  /** Minutes logged on the issue. */
  readonly loggedMinutes = input(0);

  /** Shows the values without the possibility to change them. */
  readonly readonly = input(false, { transform: booleanAttribute });

  protected readonly dateOptions = { dateStyle: 'medium' } as const;

  /** Changes of the state, priority, type, milestone, dates or estimate. */
  readonly update = output<UpdateIssueDto>();
  /** ID of the new assignee, empty to unassign. */
  readonly updateAssignee = output<string>();
  readonly addTimeLog = output<void>();

  protected readonly startDate = computed(() => toDate(this.issue().startDate));
  protected readonly dueDate = computed(() => toDate(this.issue().dueDate));
  /** The estimate in minutes as e.g. "2h 3m". */
  protected readonly formatMinutes = (minutes: string | number) =>
    formatEstimation(Number(minutes));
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
    this.update.emit({ startDate: toLocalDateTime(date) });
  }

  protected onDueDate(date: Date | null) {
    this.update.emit({ dueDate: toLocalDateTime(date) });
  }

  protected onEstimation(estimation: string | number | undefined) {
    if (estimation === undefined || estimation === '') {
      return;
    }
    this.update.emit({ estimation: Number(estimation) });
  }
}

/** The format of the backend's `LocalDateTime` issue dates. */
const DATE_TIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

/** A picked day as the start of that day in the backend's format. */
function toLocalDateTime(date: Date | null): string | null {
  return date ? format(startOfDay(date), DATE_TIME_FORMAT) : null;
}

/** The date of the API as a `Date`, `null` if missing or invalid. */
function toDate(value: string | undefined): Date | null {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? date : null;
}
