import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MilestoneDto } from '@vuestra/projects/api';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
} from '@vuestra/projects/data-access';
import { lastValueFrom } from 'rxjs';
import { MilestoneTable } from './milestone-table';
import { ViewProjectStore } from './view-project-store';

export type MilestoneFilter = 'all' | 'open' | 'finished';

/** The milestones matching the filter. */
export function filterMilestones(
  milestones: readonly MilestoneDto[],
  filter: MilestoneFilter
): MilestoneDto[] {
  return milestones.filter(
    milestone =>
      filter === 'all' || milestone.closed === (filter === 'finished')
  );
}

/** Number of issues per milestone ID. */
export function countIssuesByMilestone(
  issues: readonly { milestone?: { id: string } | null }[]
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const issue of issues) {
    const id = issue.milestone?.id;
    if (id) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Milestones of the project, filtered by status, with "New milestone" as the
 * view's primary action.
 */
@Component({
  selector: 'project-milestones',
  imports: [
    Card,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    SelectButtonImports,
    SkeletonDirective,
    MilestoneTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewMilestones'">
      @if (projectQuery.isError()) {
        <vx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *vxSkeleton="true; height: '200px'"></div>
      } @else if (projectQuery.isSuccess()) {
        <div class="mb-4 flex flex-wrap items-center gap-2">
          <vx-select-button
            [attr.aria-label]="t('statusFilter')"
            [(value)]="filter"
          >
            <vx-select-button-option value="all">
              {{ t('all') }}
              <span class="tabular-nums">{{ counts().all }}</span>
            </vx-select-button-option>
            <vx-select-button-option value="open">
              {{ t('open') }}
              <span class="tabular-nums">{{ counts().open }}</span>
            </vx-select-button-option>
            <vx-select-button-option value="finished">
              {{ t('finished') }}
              <span class="tabular-nums">{{ counts().finished }}</span>
            </vx-select-button-option>
          </vx-select-button>

          @if (canEdit()) {
            <button class="ms-auto" vx-button (click)="onAddMilestone($event)">
              <vx-icon size="s">add</vx-icon> {{ t('newMilestone') }}
            </button>
          }
        </div>

        <vx-card flush>
          @if (milestonesQuery.isLoading()) {
            <div *vxSkeleton="true; height: '150px'"></div>
          } @else if (milestonesQuery.isError()) {
            <vx-api-error-box [query]="milestonesQuery" />
          } @else if (milestones().length === 0) {
            <vx-empty-state
              icon="flag"
              [text]="canEdit() ? t('noMilestonesDescription') : ''"
              [title]="t('noMilestones')"
            />
          } @else if (filteredMilestones().length === 0) {
            <p class="text-muted-foreground p-6 text-center text-sm">
              {{ t('noMatches') }}
            </p>
          } @else {
            <milestone-table
              [issueCounts]="issueCounts()"
              [milestones]="filteredMilestones()"
              [readonly]="!canEdit()"
              (delete)="onDeleteMilestone($event)"
              (edit)="onEditMilestone($event)"
              (toggleFinished)="onToggleMilestoneFinished($event)"
            />
          }
        </vx-card>
      }
    </ng-container>
  `,
})
export class ProjectMilestones {
  private readonly store = inject(ViewProjectStore);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly canEdit = this.store.canEdit;
  protected readonly milestonesQuery = this.store.milestonesQuery;

  /** The issues of the project, for the number of issues per milestone. */
  private readonly issuesQuery = injectQuery(() => {
    const slug = this.projectQuery.data()?.slug ?? '';
    return {
      queryKey: [...PROJECT_ISSUES_KEYS.issues(slug), 'all'],
      queryFn: () =>
        lastValueFrom(this.projectIssuesApiService.read(slug, { $top: 1000 })),
      enabled: !!slug,
    };
  });

  protected readonly filter = signal<MilestoneFilter>('all');

  protected readonly milestones = computed(
    () => this.milestonesQuery.data()?.data ?? []
  );
  protected readonly filteredMilestones = computed(() =>
    filterMilestones(this.milestones(), this.filter())
  );
  protected readonly counts = computed(() => {
    const finished = this.milestones().filter(
      milestone => milestone.closed
    ).length;
    return {
      all: this.milestones().length,
      open: this.milestones().length - finished,
      finished,
    };
  });
  protected readonly issueCounts = computed(() =>
    countIssuesByMilestone(this.issuesQuery.data()?.data ?? [])
  );

  onAddMilestone($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.openMilestoneDialog(project);
    return false;
  }

  onEditMilestone(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.openMilestoneDialog(project, milestone);
    }
  }

  onToggleMilestoneFinished(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.toggleMilestoneFinished(project, milestone);
    }
  }

  onDeleteMilestone(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.deleteMilestoneConfirmation(project, milestone);
    }
  }
}
