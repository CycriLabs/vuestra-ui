import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import {
  booleanAttribute,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { Card } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { SprintDto, WorkflowStateDto } from '@vuestra/projects/api';
import { BacklogIssueRow } from './backlog-issue-row';
import { BacklogSectionHeader } from './backlog-section-header';
import {
  BacklogMove,
  BacklogSection,
  rankRelativeTo,
  ScrumIssue,
} from './scrum-layout';

/** Key of a section for collapsing it; the backlog has no sprint ID. */
const sectionKey = (section: BacklogSection) => section.id ?? 'backlog';

/**
 * The sprints and the backlog as collapsible cards with one row per issue. Issues
 * can be reordered and moved between the sections by drag & drop; a drop is
 * only emitted as `moved`, the consumer updates the sections. With `actions`,
 * the sprints can be created, started, completed, edited and deleted and
 * issues added to the backlog.
 */
@Component({
  selector: 'backlog-sections',
  imports: [
    CdkDrag,
    CdkDropList,
    CdkDropListGroup,
    TranslocoDirective,
    Card,
    Icon,
    BacklogIssueRow,
    BacklogSectionHeader,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'projects.secViewBacklog'"
      cdkDropListGroup
      class="flex flex-col gap-4"
    >
      @for (section of sections(); track trackSection(section)) {
        @let collapsed = isCollapsed(section);
        <vx-card flush>
          <section [attr.aria-label]="section.sprint?.name ?? t('backlog')">
            <backlog-section-header
              [actions]="actions()"
              [canStart]="canStart()"
              [collapsed]="collapsed"
              [doneStateIds]="doneStateIds()"
              [section]="section"
              [today]="today()"
              (completeSprint)="completeSprint.emit($event)"
              (createSprint)="createSprint.emit()"
              (deleteSprint)="deleteSprint.emit($event)"
              (editSprint)="editSprint.emit($event)"
              (startSprint)="startSprint.emit($event)"
              (toggleSection)="toggle(section)"
            />

            @if (!collapsed) {
              <div
                cdkDropList
                class="flex min-h-12 flex-col"
                role="list"
                [attr.aria-label]="section.sprint?.name ?? t('backlog')"
                [cdkDropListData]="section"
                [cdkDropListDisabled]="disabled() || readonly()"
                (cdkDropListDropped)="onDrop($event)"
              >
                @for (issue of section.issues; track issue.id) {
                  <backlog-issue-row
                    cdkDrag
                    class="bg-card hover:bg-muted/50 border-b last:border-b-0"
                    role="listitem"
                    [assigneeName]="assigneeName(issue)"
                    [cdkDragData]="issue"
                    [class.cursor-grab]="!disabled() && !readonly()"
                    [issue]="issue"
                    [movable]="!readonly()"
                    [projectSlug]="projectSlug()"
                    [state]="stateOf(issue)"
                  />
                } @empty {
                  <p
                    class="text-muted-foreground m-3 flex min-h-12 items-center justify-center rounded-lg border border-dashed text-sm"
                  >
                    {{ t(readonly() ? 'noIssuesReadonly' : 'noIssues') }}
                  </p>
                }
              </div>
              @if (!section.sprint && actions() && canAddIssue()) {
                <button
                  class="text-muted-foreground hover:bg-muted/50 hover:text-foreground flex w-full cursor-pointer items-center gap-2 border-t px-3 py-2 text-start text-sm"
                  type="button"
                  (click)="addIssue.emit()"
                >
                  <vx-icon size="s">add</vx-icon> {{ t('addIssue') }}
                </button>
              }
            }
          </section>
        </vx-card>
      }
    </div>
  `,
  styles: `
    .cdk-drag-placeholder {
      opacity: 0.4;
    }

    .cdk-drag-preview {
      box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.15);
      cursor: grabbing;
    }

    .cdk-drag-animating,
    .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
      transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }
  `,
  host: {
    class: 'block',
  },
})
export class BacklogSections {
  readonly sections = input.required<readonly BacklogSection[]>();
  readonly projectSlug = input.required<string>();
  /** Display names of the assignees by ID. */
  readonly assigneeNames = input<ReadonlyMap<string, string>>(new Map());
  /** Disables drag & drop, e.g. while a move is saved. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the issues without the possibility to move them. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Shows the actions of the sprints: start, complete, edit and delete. */
  readonly actions = input(false, { transform: booleanAttribute });
  /** Whether the actions include adding issues to the backlog. */
  readonly canAddIssue = input(true, { transform: booleanAttribute });
  /** Whether a planned sprint can be started, i.e. no sprint is active. */
  readonly canStart = input(true, { transform: booleanAttribute });
  /** Workflow states by ID, to show the state of each issue. */
  readonly states = input<ReadonlyMap<string, WorkflowStateDto>>(new Map());
  /** IDs of the workflow states of the `DONE` category, for the progress. */
  readonly doneStateIds = input<ReadonlySet<string>>(new Set());
  /** Reference day for the days left of the active sprint. */
  readonly today = input<Date>(new Date());

  readonly moved = output<BacklogMove>();
  readonly editSprint = output<SprintDto>();
  readonly deleteSprint = output<SprintDto>();
  readonly startSprint = output<SprintDto>();
  readonly completeSprint = output<SprintDto>();
  readonly createSprint = output<void>();
  readonly addIssue = output<void>();

  private readonly collapsedKeys = signal<ReadonlySet<string>>(new Set());

  protected trackSection(section: BacklogSection): string {
    return sectionKey(section);
  }

  protected isCollapsed(section: BacklogSection): boolean {
    return this.collapsedKeys().has(sectionKey(section));
  }

  protected toggle(section: BacklogSection) {
    const key = sectionKey(section);
    this.collapsedKeys.update(keys => {
      const next = new Set(keys);
      if (!next.delete(key)) {
        next.add(key);
      }
      return next;
    });
  }

  protected assigneeName(issue: ScrumIssue): string | undefined {
    return issue.assignee
      ? this.assigneeNames().get(issue.assignee)
      : undefined;
  }

  protected stateOf(issue: ScrumIssue): WorkflowStateDto | undefined {
    return issue.workflowStateId
      ? this.states().get(issue.workflowStateId)
      : undefined;
  }

  protected onDrop(
    event: CdkDragDrop<BacklogSection, BacklogSection, ScrumIssue>
  ) {
    const { previousContainer, container, previousIndex, currentIndex } = event;
    if (previousContainer === container && previousIndex === currentIndex) {
      return;
    }

    const issue = event.item.data;
    const others = container.data.issues.filter(other => other.id !== issue.id);
    this.moved.emit({
      issue,
      from: previousContainer.data.id,
      to: container.data.id,
      rank: rankRelativeTo(others, currentIndex),
    });
  }
}
