import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { Progress } from '@vuestra/components/progress';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { SprintDto } from '@vuestra/projects/api';
import { formatEstimation, SprintEndTag } from '@vuestra/projects/ui';
import {
  BacklogSection,
  parseLocalDate,
  remainingDays,
  sprintProgress,
} from './scrum-layout';

/**
 * Header of a backlog section on a muted band; the name toggles the section.
 * The active sprint shows its progress and "Complete sprint" as primary
 * action, planned sprints "Start", the backlog "Create sprint".
 */
@Component({
  selector: 'backlog-section-header',
  imports: [
    TranslocoDirective,
    TranslocoDatePipe,
    Button,
    Icon,
    MenuImports,
    Progress,
    Tag,
    SprintEndTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewBacklog'">
      <button
        class="hover:bg-background -ms-1 flex cursor-pointer items-center gap-1 rounded-md px-1 py-1 text-start text-sm font-semibold"
        type="button"
        [attr.aria-expanded]="!collapsed()"
        (click)="toggleSection.emit()"
      >
        <vx-icon size="s">
          {{ collapsed() ? 'chevron_right' : 'expand_more' }}
        </vx-icon>
        {{ section().sprint?.name ?? t('backlog') }}
      </button>

      @if (section().sprint; as sprint) {
        @if (sprint.state === 'ACTIVE') {
          <vx-tag variant="success">{{ t('active') }}</vx-tag>
          <sprint-end-tag [remainingDays]="daysLeft()" />
        }
        @if (sprint.startDate && sprint.endDate) {
          <span class="text-muted-foreground text-xs">
            {{ date(sprint.startDate) | translocoDate: dateFormat }} –
            {{ date(sprint.endDate) | translocoDate: dateFormat }}
          </span>
        }
        <span class="text-muted-foreground text-xs">
          {{ t('issueCount', { count: section().issues.length }) }}
        </span>
      } @else {
        <span class="text-muted-foreground text-xs">
          {{
            t('openIssues', {
              count: section().issues.length,
              estimation: estimation(),
            })
          }}
        </span>
      }

      <span class="ms-auto flex items-center gap-2">
        @if (section().sprint; as sprint) {
          @if (sprint.state === 'ACTIVE') {
            <span class="flex items-center gap-2 text-xs tabular-nums">
              <vx-progress
                class="w-[120px]"
                size="s"
                type="success"
                [attr.aria-label]="t('progress')"
                [percentage]="percentage()"
              />
              {{ t('done', progressLabel()) }}
            </span>
            @if (actions()) {
              <button size="sm" vx-button (click)="completeSprint.emit(sprint)">
                {{ t('completeSprint') }}
              </button>
            }
          } @else if (actions()) {
            <button
              size="sm"
              variant="outline"
              vx-button
              [disabled]="!canStart()"
              [title]="canStart() ? '' : t('otherSprintActive')"
              (click)="startSprint.emit(sprint)"
            >
              {{ t('start') }}
            </button>
          }
          @if (actions()) {
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('sprintActions', { sprint: sprint.name })"
              [vxMenuTrigger]="menu"
            >
              <vx-icon size="s">more_horiz</vx-icon>
            </button>
            <vx-menu #menu="ngMenu">
              <ng-template ngMenuContent>
                <button
                  value="edit"
                  vxMenuItem
                  (click)="editSprint.emit(sprint)"
                >
                  <vx-icon size="s">edit</vx-icon>
                  <span>{{ t('edit') }}</span>
                </button>
                @if (sprint.state === 'PLANNED') {
                  <button
                    value="delete"
                    variant="destructive"
                    vxMenuItem
                    (click)="deleteSprint.emit(sprint)"
                  >
                    <vx-icon size="s">delete</vx-icon>
                    <span>{{ t('delete') }}</span>
                  </button>
                }
              </ng-template>
            </vx-menu>
          }
        } @else if (actions()) {
          <button
            size="sm"
            variant="outline"
            vx-button
            (click)="createSprint.emit()"
          >
            <vx-icon size="s">add</vx-icon> {{ t('createSprint') }}
          </button>
        }
      </span>
    </ng-container>
  `,
  host: {
    class: 'bg-muted flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2',
    '[class.border-b]': '!collapsed()',
  },
})
export class BacklogSectionHeader {
  readonly section = input.required<BacklogSection>();
  readonly collapsed = input(false, { transform: booleanAttribute });
  /** IDs of the workflow states of the `DONE` category, for the progress. */
  readonly doneStateIds = input<ReadonlySet<string>>(new Set());
  readonly actions = input(false, { transform: booleanAttribute });
  readonly canStart = input(true, { transform: booleanAttribute });
  /** Reference day for the days left; defaults to today. */
  readonly today = input<Date>(new Date());

  readonly toggleSection = output<void>();
  readonly createSprint = output<void>();
  readonly editSprint = output<SprintDto>();
  readonly deleteSprint = output<SprintDto>();
  readonly startSprint = output<SprintDto>();
  readonly completeSprint = output<SprintDto>();

  protected readonly dateFormat = { dateStyle: 'medium' } as const;

  protected readonly estimation = computed(() =>
    formatEstimation(this.section().estimation)
  );
  protected readonly daysLeft = computed(() => {
    const sprint = this.section().sprint;
    return sprint ? remainingDays(sprint, this.today()) : null;
  });
  private readonly progress = computed(() =>
    sprintProgress(this.section().issues, this.doneStateIds())
  );
  protected readonly percentage = computed(() => {
    const { done, committed } = this.progress();
    return committed > 0 ? Math.round((done / committed) * 100) : 0;
  });
  protected readonly progressLabel = computed(() => ({
    done: formatEstimation(this.progress().done),
    committed: formatEstimation(this.progress().committed),
  }));

  protected date(date: string): Date {
    return parseLocalDate(date);
  }
}
