import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox, NotificationBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TabImports } from '@eam-js/components/tabs';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CreateWorkflowDto, IssuesRequestParamDto } from '@eam-js/projects/api';
import { IssueTable } from '@eam-js/projects/shared';
import { ProjectIssues } from '@eam-js/projects/ui';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { CreateProjectWorkflow } from './create-project-workflow';
import { ProjectDetails } from './project-details';
import { ProjectMilestones } from './project-milestones';
import { ProjectWorkflow } from './project-workflow';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    HeadingActionsPortalComponent,
    Icon,
    SkeletonDirective,
    TabImports,
    IssueTable,
    ProjectIssues,
    ProjectDetails,
    ProjectMilestones,
    ProjectWorkflow,
    CreateProjectWorkflow,
    NotificationBox,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <vx-heading-actions-portal id="projects-shell-title__portal">
        <h1 *vxSkeleton="projectQuery.isLoading(); width: '200px'">
          {{ projectQuery.data()?.title }}
        </h1>
      </vx-heading-actions-portal>

      <vx-heading-actions-portal id="projects-shell-actions__portal">
        @let loading = projectQuery.isLoading();
        <button
          *vxSkeleton="loading; type: 'vx-btn'"
          disabled
          variant="outline"
          vx-button
          [routerLink]="['edit']"
        >
          <vx-icon>edit</vx-icon> {{ t('edit') }}
        </button>
        <button
          *vxSkeleton="loading; type: 'vx-btn'"
          variant="outline"
          vx-button
          [disabled]="projectQuery.isError()"
          (click)="onDeleteProject($event)"
        >
          <vx-icon>delete</vx-icon> {{ t('delete') }}
        </button>
        <button
          *vxSkeleton="loading; type: 'vx-btn'"
          variant="outline"
          vx-button
          [disabled]="projectQuery.isError()"
          (click)="onCreateIssue($event)"
        >
          <vx-icon>add</vx-icon> {{ t('issue') }}
        </button>
      </vx-heading-actions-portal>

      <div class="grid h-full grid-cols-12 gap-4">
        <div class="col-span-9">
          @if (projectQuery.isSuccess() && !projectQuery.data().workflowId) {
            <vx-notification-box class="mb-4" type="info">
              {{ t('no-workflow-assigned') }}
            </vx-notification-box>
          }

          <vx-tab-group
            class="block h-full"
            stretchTabs="true"
            [(selectedTab)]="selectedTab"
          >
            <vx-tab value="details" [label]="t('details')">
              <project-details class="block" />
            </vx-tab>
            <vx-tab value="milestones" [label]="t('milestones')">
              <project-milestones class="block" />
            </vx-tab>
            <vx-tab value="workflow" [label]="t('workflow')">
              @if (workflowQuery.isSuccess()) {
                <project-workflow
                  class="block"
                  [workflow]="workflowQuery.data()"
                />
              } @else if (!workflowQuery.isEnabled()) {
                <create-project-workflow
                  class="block"
                  (create)="onCreateWorkflow($event)"
                />
                />
              }
            </vx-tab>
            <vx-tab value="issues" [label]="t('issues')">
              <ng-template ngTabContent>
                @if (projectQuery.isSuccess()) {
                  <issue-table [filter]="issueFilter()" />
                }
              </ng-template>
            </vx-tab>
          </vx-tab-group>
        </div>

        <div class="col-span-3">
          @if (issuesQuery.isError()) {
            <vx-api-error-box [query]="issuesQuery" />
          } @else if (issuesQuery.isLoading()) {
            <div
              *vxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
            ></div>
          } @else if (issuesQuery.isSuccess()) {
            <project-issues
              [issues]="issuesQuery.data()"
              (create)="onCreateIssue($event)"
            />
          }
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProjectStore],
  host: {
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteProject($event)',
  },
})
export class ViewProject {
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly issuesQuery = this.store.issuesQuery;
  protected readonly workflowQuery = this.store.workflowQuery;

  protected selectedTab = linkedQueryParam('selectedTab', {
    defaultValue: 'details',
  });
  protected readonly issueFilter = computed<IssuesRequestParamDto>(() => ({
    project: [this.projectQuery.data()?.id || ''],
  }));

  onDeleteProject($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.deleteProjectConfirmation(project);
    return false;
  }

  onCreateIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.openCreateIssueDialog(project);
    return false;
  }

  protected onCreateWorkflow($event: CreateWorkflowDto) {
    this.store.createWorkflow($event);
  }
}
