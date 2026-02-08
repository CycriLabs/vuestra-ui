import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssuesRequestParamDto } from '@eam-js/projects/api';
import { IssueTable } from '@eam-js/projects/shared';
import { ProjectIssues } from '@eam-js/projects/ui';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { ProjectDetails } from './project-details';
import { ProjectMilestones } from './project-milestones';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    MatTabsModule,
    TranslocoDirective,
    HeadingActionsPortalComponent,
    ApiErrorBox,
    Button,
    Icon,
    SkeletonDirective,
    IssueTable,
    ProjectIssues,
    ProjectDetails,
    ProjectMilestones,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1 *eamxSkeleton="projectQuery.isLoading(); width: '200px'">
          {{ projectQuery.data()?.title }}
        </h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        @let loading = projectQuery.isLoading();
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          disabled
          eamx-button
          variant="outline"
          [routerLink]="['edit']"
        >
          <eamx-icon>edit</eamx-icon> {{ t('edit') }}
        </button>
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          eamx-button
          variant="outline"
          [disabled]="projectQuery.isError()"
          (click)="onDeleteProject($event)"
        >
          <eamx-icon>delete</eamx-icon> {{ t('delete') }}
        </button>
        <button
          *eamxSkeleton="loading; type: 'eamx-btn'"
          eamx-button
          variant="outline"
          [disabled]="projectQuery.isError()"
          (click)="onCreateIssue($event)"
        >
          <eamx-icon>add</eamx-icon> {{ t('issue') }}
        </button>
      </eamx-heading-actions-portal>

      <div class="grid h-full grid-cols-12 gap-4">
        <div class="col-span-9">
          <mat-tab-group
            class="h-full"
            mat-stretch-tabs="false"
            [(selectedIndex)]="selectedTab"
          >
            <mat-tab [label]="t('details')">
              <project-details class="block p-2" />
            </mat-tab>
            <mat-tab [label]="t('milestones')">
              <project-milestones class="block p-2" />
            </mat-tab>
            <mat-tab [label]="t('issues')">
              <ng-template matTabContent>
                @if (projectQuery.isSuccess()) {
                  <issue-table class="p-2" [filter]="issueFilter()" />
                }
              </ng-template>
            </mat-tab>
          </mat-tab-group>
        </div>

        <div class="col-span-3">
          @if (issuesQuery.isError()) {
            <eamx-api-error-box [query]="issuesQuery" />
          } @else if (issuesQuery.isLoading()) {
            <div
              *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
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
  styles: [
    `
      .mat-mdc-tab-body-wrapper {
        height: 100%;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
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

  protected selectedTab = linkedQueryParam('selectedTab');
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
}
