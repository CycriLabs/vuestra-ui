import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellActions,
  FeatureShellMenubar,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TabNavImports } from '@vuestra/components/tabs';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ProjectIssues } from '@vuestra/projects/ui';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    FeatureShellActions,
    FeatureShellMenubar,
    FeatureShellTitle,
    Icon,
    SkeletonDirective,
    TabNavImports,
    ProjectIssues,
    NotificationBox,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="projectQuery.isLoading(); width: '200px'">
          {{ projectQuery.data()?.title }}
        </span>
      </ng-container>

      <ng-container *vxShellActions>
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
      </ng-container>

      <nav
        *vxShellMenubar
        class="-ml-3"
        variant="underline"
        vx-tab-nav-bar
        [attr.aria-label]="projectQuery.data()?.title"
      >
        <a routerLink="details" vxTabLink>{{ t('details') }}</a>
        <a routerLink="milestones" vxTabLink>{{ t('milestones') }}</a>
        <a routerLink="workflow" vxTabLink>{{ t('workflow') }}</a>
        <a routerLink="issues" vxTabLink>{{ t('issues') }}</a>
        <a routerLink="boards" vxTabLink>{{ t('boards') }}</a>
        @if (projectQuery.data()?.scrumEnabled) {
          <a routerLink="backlog" vxTabLink>{{ t('backlog') }}</a>
          <a routerLink="sprint" vxTabLink>{{ t('sprint') }}</a>
        }
      </nav>

      <div class="grid h-full grid-cols-12 gap-4">
        <div class="col-span-9">
          @if (projectQuery.isSuccess() && !projectQuery.data().workflowId) {
            <vx-notification-box class="mb-4" type="info">
              {{ t('no-workflow-assigned') }}
            </vx-notification-box>
          }

          <router-outlet />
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
}
