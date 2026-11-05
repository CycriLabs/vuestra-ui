import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { SprintDto } from '@vuestra/projects/api';
import {
  formatEstimation,
  IssueCard,
  IssueCardModel,
} from '@vuestra/projects/ui';
import {
  BacklogMove,
  BacklogSection,
  parseLocalDate,
  rankRelativeTo,
  ScrumIssue,
} from './scrum-layout';

/** Key of a section for collapsing it; the backlog has no sprint ID. */
const sectionKey = (section: BacklogSection) => section.id ?? 'backlog';

/**
 * The sprints and the backlog as collapsible sections of issue cards. Issues
 * can be reordered and moved between the sections by drag & drop; a drop is
 * only emitted as `moved`, the consumer updates the sections. With `actions`,
 * the sprints can be started, completed, edited and deleted.
 */
@Component({
  selector: 'backlog-sections',
  imports: [
    CdkDrag,
    CdkDropList,
    CdkDropListGroup,
    TranslocoDirective,
    TranslocoDatePipe,
    Button,
    Icon,
    IssueCard,
    Tag,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'projects.secViewBacklog'"
      cdkDropListGroup
      class="flex flex-col gap-3"
    >
      @for (section of sections(); track trackSection(section)) {
        @let collapsed = isCollapsed(section);
        <section
          class="bg-muted rounded-lg"
          [attr.aria-label]="section.sprint?.name ?? t('backlog')"
        >
          <header class="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2">
            <button
              class="hover:bg-background flex cursor-pointer items-center gap-1 rounded-lg px-1 py-1 text-left text-sm font-medium"
              type="button"
              [attr.aria-expanded]="!collapsed"
              (click)="toggle(section)"
            >
              <vx-icon size="s">
                {{ collapsed ? 'chevron_right' : 'expand_more' }}
              </vx-icon>
              {{ section.sprint?.name ?? t('backlog') }}
            </button>

            @if (section.sprint; as sprint) {
              @if (sprint.state === 'ACTIVE') {
                <vx-tag variant="info">{{ t('active') }}</vx-tag>
              }
              @if (sprint.startDate && sprint.endDate) {
                <span class="text-muted-foreground text-xs">
                  {{ date(sprint.startDate) | translocoDate: dateFormat }} –
                  {{ date(sprint.endDate) | translocoDate: dateFormat }}
                </span>
              }
              @if (sprint.goal) {
                <span class="text-muted-foreground truncate text-xs">{{
                  sprint.goal
                }}</span>
              }
            }

            <span
              class="text-muted-foreground ml-auto flex items-center gap-3 text-xs tabular-nums"
            >
              <span class="flex items-center gap-1" [title]="t('issueCount')">
                <vx-icon size="xs">assignment</vx-icon>
                {{ section.issues.length }}
              </span>
              <span class="flex items-center gap-1" [title]="t('estimation')">
                <vx-icon size="xs">schedule</vx-icon>
                {{ estimation(section) }}
              </span>
            </span>

            @if (section.sprint; as sprint) {
              @if (actions()) {
                <span class="flex items-center gap-1">
                  @if (sprint.state === 'ACTIVE') {
                    <button
                      size="sm"
                      type="button"
                      variant="outline"
                      vx-button
                      (click)="completeSprint.emit(sprint)"
                    >
                      <vx-icon size="s">flag</vx-icon> {{ t('complete') }}
                    </button>
                  } @else {
                    <button
                      size="sm"
                      type="button"
                      variant="outline"
                      vx-button
                      [disabled]="!canStart()"
                      [title]="canStart() ? '' : t('otherSprintActive')"
                      (click)="startSprint.emit(sprint)"
                    >
                      <vx-icon size="s">play_arrow</vx-icon> {{ t('start') }}
                    </button>
                  }
                  <button
                    size="icon"
                    type="button"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('editSprint', { sprint: sprint.name })"
                    (click)="editSprint.emit(sprint)"
                  >
                    <vx-icon size="s">edit</vx-icon>
                  </button>
                  @if (sprint.state === 'PLANNED') {
                    <button
                      size="icon"
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-label]="
                        t('deleteSprint', { sprint: sprint.name })
                      "
                      (click)="deleteSprint.emit(sprint)"
                    >
                      <vx-icon size="s">delete</vx-icon>
                    </button>
                  }
                </span>
              }
            }
          </header>

          @if (!collapsed) {
            <div
              cdkDropList
              class="flex min-h-14 flex-col gap-2 px-2 pb-2"
              role="list"
              [attr.aria-label]="section.sprint?.name ?? t('backlog')"
              [cdkDropListData]="section"
              [cdkDropListDisabled]="disabled()"
              (cdkDropListDropped)="onDrop($event)"
            >
              @for (issue of section.issues; track issue.id) {
                <div
                  cdkDrag
                  role="listitem"
                  [cdkDragData]="issue"
                  [class.cursor-grab]="!disabled()"
                >
                  <issue-card [issue]="card(issue)" />
                </div>
              } @empty {
                <p
                  class="text-muted-foreground flex min-h-12 items-center justify-center rounded-lg border border-dashed text-xs"
                >
                  {{ t('noIssues') }}
                </p>
              }
            </div>
          }
        </section>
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
  /** Shows the actions of the sprints: start, complete, edit and delete. */
  readonly actions = input(false, { transform: booleanAttribute });
  /** Whether a planned sprint can be started, i.e. no sprint is active. */
  readonly canStart = input(true, { transform: booleanAttribute });

  readonly moved = output<BacklogMove>();
  readonly editSprint = output<SprintDto>();
  readonly deleteSprint = output<SprintDto>();
  readonly startSprint = output<SprintDto>();
  readonly completeSprint = output<SprintDto>();

  protected readonly dateFormat = { dateStyle: 'medium' } as const;

  private readonly collapsedKeys = signal<ReadonlySet<string>>(new Set());

  protected readonly project = computed(() => ({ slug: this.projectSlug() }));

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

  protected estimation(section: BacklogSection): string {
    return formatEstimation(section.estimation);
  }

  protected date(date: string): Date {
    return parseLocalDate(date);
  }

  protected card(issue: ScrumIssue): IssueCardModel {
    const assignee = issue.assignee
      ? this.assigneeNames().get(issue.assignee)
      : undefined;
    return {
      businessId: issue.businessId,
      title: issue.title,
      type: issue.type,
      priority: issue.priority,
      estimation: issue.estimation,
      project: this.project(),
      assignee: assignee ? { name: assignee } : undefined,
    };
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
