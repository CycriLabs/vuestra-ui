import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntityAttachments } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Stat, Stats } from '@vuestra/components/stat';
import { Tag } from '@vuestra/components/tag';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ProjectComments } from '@vuestra/projects/shared';
import { ProjectAttachmentsAdapters } from '../attachments/project-attachments-adapters';
import { ProjectAboutCard } from './project-about-card';
import { ProjectScrumStore } from './project-scrum-store';
import { ProjectRecentIssues } from './project-recent-issues';
import { ProjectSprintActions } from './project-sprint-actions';
import { ProjectSprintCard } from './project-sprint-card';
import {
  countByState,
  milestoneSummary,
  overdueIssues,
} from './project-overview-stats';
import { ViewProjectStore } from './view-project-store';

/** Overview of a project: numbers, current sprint, recent work and facts. */
@Component({
  selector: 'project-details',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    Icon,
    EntityAttachments,
    SkeletonDirective,
    Stat,
    Stats,
    Tag,
    Tooltip,
    ProjectAboutCard,
    ProjectComments,
    ProjectRecentIssues,
    ProjectSprintCard,
  ],
  template: `
    @if (projectQuery.isError()) {
      <vx-api-error-box [query]="projectQuery" />
    } @else if (projectQuery.isLoading()) {
      <div *vxSkeleton="true; height: '200px'"></div>
    } @else if (projectQuery.isSuccess()) {
      @let project = projectQuery.data();
      <div
        *transloco="let t; prefix: 'projects.secViewProject'"
        class="flex flex-col gap-3"
      >
        @let overdue = firstOverdue();
        @let overdueText =
          !openIssuesQuery.isSuccess()
            ? ''
            : overdue
              ? t('overdueFirst', {
                  key: overdue.businessId,
                  title: overdue.title,
                })
              : t('nothingOverdue');
        @let versions = milestoneVersions();
        @let finishedText =
          versions.finished
            ? t('milestoneFinished', { version: versions.finished })
            : '';
        @let openText =
          versions.open ? t('milestoneOpen', { version: versions.open }) : '';

        <vx-stats>
          <vx-stat
            *vxSkeleton="openIssuesQuery.isLoading(); height: statHeight"
            [description]="openDescription()"
            [title]="t('openIssues')"
            [value]="openCount() ?? '—'"
          />
          <vx-stat
            *vxSkeleton="
              openIssuesQuery.isLoading() || doneIssuesQuery.isLoading();
              height: statHeight
            "
            [description]="t('ofIssues', { total: totalCount() ?? '—' })"
            [title]="t('done')"
            [value]="doneCount() ?? '—'"
          />
          <vx-stat
            *vxSkeleton="openIssuesQuery.isLoading(); height: statHeight"
            [class]="overdueClass()"
            [description]="overdueText"
            [title]="t('overdue')"
            [value]="overdueCount() ?? '—'"
          />
          <vx-stat
            *vxSkeleton="milestonesQuery.isLoading(); height: statHeight"
            [description]="
              finishedText && openText
                ? finishedText + ' · ' + openText
                : finishedText || openText
            "
            [title]="t('milestones')"
            [value]="milestoneCount() ?? '—'"
          />
        </vx-stats>

        <!-- the side column is as wide as one stat, so both rows align; it
             depends on the width of the content, not of the screen, since the
             sidebar can be open or collapsed -->
        <div class="@container">
          <div class="grid items-start gap-3 @5xl:grid-cols-4">
            <div class="flex min-w-0 flex-col gap-3 @5xl:col-span-3">
              <project-sprint-card />

              <project-recent-issues />

              <vx-card>
                <vx-card-header>
                  <vx-card-title>{{ t('recentComments') }}</vx-card-title>
                </vx-card-header>
                <vx-card-content>
                  @if (commentsQuery.isError()) {
                    <vx-api-error-box [query]="commentsQuery" />
                  } @else if (commentsQuery.isLoading()) {
                    <div
                      *vxSkeleton="
                        true;
                        repeat: 3;
                        className: 'mb-2';
                        height: '48px'
                      "
                    ></div>
                  } @else if (commentsQuery.isSuccess()) {
                    <project-comments
                      [comments]="commentsQuery.data()"
                      [projectSlug]="project.slug"
                    />
                  }
                </vx-card-content>
              </vx-card>
            </div>

            <div class="flex min-w-0 flex-col gap-3">
              <project-about-card [project]="project" />

              @if (attachmentsAdapter(); as adapter) {
                <vx-card>
                  <vx-card-header>
                    <vx-card-title class="truncate">
                      {{ t('attachments') }}
                    </vx-card-title>
                    @if (canEdit()) {
                      <button
                        class="shrink-0"
                        size="icon-s"
                        variant="outline"
                        vx-button
                        [attr.aria-label]="t('addAttachment')"
                        [disabled]="attachments.uploading()"
                        [vxTooltip]="t('addAttachment')"
                        (click)="attachments.add()"
                      >
                        <vx-icon size="s">add</vx-icon>
                      </button>
                    }
                  </vx-card-header>
                  <vx-card-content>
                    <entity-attachments
                      #attachments="entityAttachments"
                      [adapter]="adapter"
                      [addButton]="false"
                      [removable]="canEdit()"
                    />
                  </vx-card-content>
                </vx-card>
              }

              <vx-card>
                <vx-card-header>
                  <vx-card-title>{{ t('milestones') }}</vx-card-title>
                  <a
                    class="text-primary text-sm hover:underline"
                    routerLink="../milestones"
                  >
                    {{ t('all') }}
                  </a>
                </vx-card-header>
                <vx-card-content>
                  @if (milestonesQuery.isError()) {
                    <vx-api-error-box [query]="milestonesQuery" />
                  } @else if (milestonesQuery.isLoading()) {
                    <div
                      *vxSkeleton="
                        true;
                        repeat: 3;
                        className: 'mb-2';
                        height: '24px'
                      "
                    ></div>
                  } @else {
                    <ul class="flex flex-col gap-2 text-sm">
                      @for (
                        milestone of recentMilestones();
                        track milestone.id
                      ) {
                        <li class="flex items-center justify-between gap-2">
                          <span class="truncate font-medium">
                            {{ milestone.version }}
                          </span>
                          @if (milestone.closed) {
                            <vx-tag prependIcon="check" variant="success">
                              {{ t('finished') }}
                            </vx-tag>
                          } @else {
                            <vx-tag outline>{{ t('open') }}</vx-tag>
                          }
                        </li>
                      } @empty {
                        <li class="text-muted-foreground">
                          {{ t('noMilestones') }}
                        </li>
                      }
                    </ul>
                  }
                </vx-card-content>
              </vx-card>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  providers: [ProjectScrumStore, ProjectSprintActions],
})
export class ProjectDetails {
  private readonly store = inject(ViewProjectStore);
  private readonly attachmentsAdapters = inject(ProjectAttachmentsAdapters);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly canEdit = this.store.canEdit;
  protected readonly commentsQuery = this.store.commentsQuery;
  protected readonly openIssuesQuery = this.store.openIssuesQuery;
  protected readonly doneIssuesQuery = this.store.doneIssuesQuery;
  protected readonly milestonesQuery = this.store.milestonesQuery;

  /** Height of a stat with a one-line description, for its placeholder. */
  protected readonly statHeight = '98px';

  private readonly today = new Date();

  private readonly openIssues = computed(
    () => this.openIssuesQuery.data()?.data ?? []
  );
  protected readonly openCount = computed(
    () => this.openIssuesQuery.data()?.meta.totalCount ?? null
  );
  protected readonly doneCount = computed(
    () => this.doneIssuesQuery.data()?.meta.totalCount ?? null
  );
  protected readonly totalCount = computed(() => {
    const open = this.openCount();
    const done = this.doneCount();
    return open === null || done === null ? null : open + done;
  });
  protected readonly openDescription = computed(() =>
    countByState(this.openIssues())
      .slice(0, 3)
      .map(({ name, count }) => `${count} ${name}`)
      .join(' · ')
  );

  private readonly overdue = computed(() =>
    overdueIssues(this.openIssues(), this.today)
  );
  protected readonly overdueCount = computed(() =>
    this.openIssuesQuery.isSuccess() ? this.overdue().length : null
  );
  protected readonly overdueClass = computed(() =>
    this.overdue().length > 0 ? '[&_.stat-value]:text-destructive' : ''
  );
  protected readonly firstOverdue = computed(() => this.overdue()[0]);

  protected readonly milestones = computed(
    () => this.milestonesQuery.data()?.data ?? []
  );
  protected readonly milestoneCount = computed(
    () => this.milestonesQuery.data()?.meta.totalCount ?? null
  );
  protected readonly recentMilestones = computed(() =>
    this.milestones().slice(0, 5)
  );
  protected readonly milestoneVersions = computed(() =>
    milestoneSummary(this.milestones())
  );

  protected readonly attachmentsAdapter = computed(() => {
    const slug = this.projectQuery.data()?.slug;
    return slug ? this.attachmentsAdapters.project(slug) : null;
  });
}
