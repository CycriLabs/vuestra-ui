import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IssueSessions } from '@vuestra/agent-sessions/shared';
import { EntityAttachments } from '@vuestra/attachments/shared';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  FeatureShellActions,
  FeatureShellDescription,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { MenuImports } from '@vuestra/components/menu';
import { Tag } from '@vuestra/components/tag';
import { ToastService } from '@vuestra/components/toast';
import { injectLocale } from '@vuestra/core/l10n';
import { IssueTypeIcon } from '@vuestra/projects/ui';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  translate,
  TranslocoDirective,
  TranslocoPipe,
} from '@vuestra/core/i18n';
import { IssueTypeMapping, UpdateIssueDto } from '@vuestra/projects/api';
import { truthy } from '@vuestra/utilities/rxjs';
import { ProjectAttachmentsAdapters } from '../attachments/project-attachments-adapters';
import {
  CreateTimeLogDialog,
  CreateTimeLogDialogData,
} from '../dialogs/create-time-log-dialog';
import {
  EditIssueDialog,
  EditIssueDialogData,
} from '../dialogs/edit-issue-dialog';
import { IssueActivity } from './ui/issue-activity';
import { IssueChildren } from './ui/issue-children';
import { IssueDescription } from './ui/issue-description';
import { IssueDetailsPanel } from './ui/issue-details-panel';
import { IssueRelationships } from './ui/issue-relationships';
import { IssueTimeLogs } from './ui/issue-time-logs';
import { ViewIssueSkeleton } from './ui/view-issue-skeleton';
import { ViewIssueStore } from './view-issue-store';

@Component({
  selector: 'view-issue',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    CardImports,
    EntityAttachments,
    FeatureShellActions,
    FeatureShellDescription,
    FeatureShellTags,
    FeatureShellTitle,
    Icon,
    MenuImports,
    SkeletonDirective,
    Tag,
    IssueActivity,
    IssueChildren,
    IssueDescription,
    IssueDetailsPanel,
    IssueRelationships,
    IssueSessions,
    IssueTimeLogs,
    IssueTypeIcon,
    ViewIssueSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <span *vxShellTitle class="flex min-w-0 items-baseline gap-3">
        @if (issueQuery.data(); as issue) {
          <span class="text-muted-foreground font-mono text-xl font-normal">
            {{ issue.businessId }}
          </span>
          <span class="truncate">{{ issue.title }}</span>
        } @else {
          <span *vxSkeleton="true; width: '300px'"></span>
        }
      </span>

      <ng-container *vxShellTags>
        @if (issueQuery.data(); as issue) {
          <vx-tag>
            <issue-type-icon size="s" [type]="issue.type" />
            {{ typeLabel() | transloco }}
          </vx-tag>
          @if (issue.workflowState; as state) {
            <vx-tag [variant]="stateVariant()">{{ state.name }}</vx-tag>
          }
        }
      </ng-container>

      <span *vxShellDescription>
        @if (issueQuery.data(); as issue) {
          {{ t('projectLabel') }}
          <a class="text-primary hover:underline" [routerLink]="projectLink()">
            {{ issue.project.title }}
          </a>
          @if (issueParentQuery.data(); as parent) {
            · {{ t('parentLabel') }}
            <a class="text-primary hover:underline" [routerLink]="parentLink()">
              {{ parent.businessId }}
            </a>
          }
          ·
          {{
            t('createdBy', {
              creator: store.creatorName(),
              date: date(issue.created),
            })
          }}
          · {{ t('updatedOn', { date: date(issue.updated) }) }}
        }
      </span>

      <ng-container *vxShellActions>
        @if (issueQuery.isSuccess() && !store.loading()) {
          @if (canEdit()) {
            <button
              size="icon"
              variant="outline"
              vx-button
              [attr.aria-label]="t('moreActions')"
              [vxMenuTrigger]="actionsMenu"
            >
              <vx-icon size="s">more_horiz</vx-icon>
            </button>
            <vx-menu #actionsMenu="ngMenu">
              <ng-template ngMenuContent>
                <button
                  value="delete"
                  variant="destructive"
                  vxMenuItem
                  (click)="onDeleteIssue($event)"
                >
                  <vx-icon size="s">delete</vx-icon>
                  <span>{{ t('delete') }}</span>
                </button>
              </ng-template>
            </vx-menu>
          }
          <button variant="outline" vx-button (click)="onCopyLink()">
            <vx-icon size="s">link</vx-icon> {{ t('copyLink') }}
          </button>
          @if (canEdit()) {
            <button vx-button (click)="onEdit()">
              <vx-icon size="s">edit</vx-icon> {{ t('edit') }}
            </button>
          }
        }
      </ng-container>

      @if (issueQuery.isError()) {
        <vx-api-error-box [query]="issueQuery" />
      } @else if (store.loading()) {
        <view-issue-skeleton />
      } @else if (issueQuery.isSuccess()) {
        @let issue = issueQuery.data();
        <div
          class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_--spacing(80)]"
        >
          <div class="flex min-w-0 flex-col gap-4">
            <issue-description
              [issue]="issue"
              [readonly]="!canEdit()"
              (updateDescription)="onUpdateDescription($event)"
            />

            <issue-children />

            @if (attachmentsAdapter(); as adapter) {
              <vx-card>
                <vx-card-header>
                  <vx-card-title>{{ t('attachments') }}</vx-card-title>
                  @if (canEdit()) {
                    <button
                      size="sm"
                      variant="outline"
                      vx-button
                      [disabled]="attachments.uploading()"
                      (click)="attachments.add()"
                    >
                      <vx-icon size="s">add</vx-icon>
                      {{ t('addAttachment') }}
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

            <issue-relationships />

            <issue-sessions [issueId]="issue.id" />

            <issue-activity />
          </div>

          <div class="flex min-w-0 flex-col gap-4">
            <issue-details-panel
              [issue]="issue"
              [loggedMinutes]="loggedMinutes()"
              [readonly]="!canEdit()"
              [sprintName]="sprintQuery.data()?.name"
              [workflow]="workflowQuery.data()"
              (addTimeLog)="onAddTimeLog()"
              (update)="onIssueUpdate($event)"
              (updateAssignee)="onUpdateAssignee($event)"
            />

            <issue-time-logs
              [estimated]="issue.estimation"
              [logged]="timeLogsSummaryQuery.data()?.data ?? []"
            />
          </div>
        </div>
      }
    </ng-container>
  `,
  providers: [ViewIssueStore],
  host: {
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class ViewIssue {
  protected readonly store = inject(ViewIssueStore);
  private readonly toastService = inject(ToastService);
  private readonly locale = injectLocale();
  private readonly confirmationSvc = inject(ConfirmationService);
  private readonly dialogService = inject(Dialog);
  private readonly attachmentsAdapters = inject(ProjectAttachmentsAdapters);

  protected readonly issueQuery = this.store.issueQuery;
  protected readonly canEdit = this.store.canEdit;
  protected readonly issueParentQuery = this.store.issueParentQuery;
  protected readonly timeLogsSummaryQuery = this.store.timeLogsSummaryQuery;
  protected readonly workflowQuery = this.store.workflowQuery;
  protected readonly sprintQuery = this.store.sprintQuery;

  protected readonly typeLabel = computed(() => {
    const type = this.issueQuery.data()?.type;
    return type ? IssueTypeMapping[type] : '';
  });
  protected readonly stateVariant = computed(() => {
    switch (this.issueQuery.data()?.workflowState?.category) {
      case 'IN_PROGRESS':
        return 'info';
      case 'DONE':
        return 'success';
      default:
        return 'default';
    }
  });
  protected readonly projectLink = computed(() => [
    '/projects',
    this.issueQuery.data()?.project.slug,
  ]);
  protected readonly parentLink = computed(() => {
    const parent = this.issueParentQuery.data();
    return ['/projects', parent?.project?.slug, 'issues', parent?.businessId];
  });
  protected readonly loggedMinutes = computed(() =>
    (this.timeLogsSummaryQuery.data()?.data ?? []).reduce(
      (sum, log) => sum + log.totalDurationMinutes,
      0
    )
  );

  constructor() {
    injectBreadcrumbLabel(() => this.issueQuery.data()?.businessId);
    injectBreadcrumbLabel(() => this.issueQuery.data()?.project.title, {
      parent: true,
    });
  }

  protected readonly attachmentsAdapter = computed(() => {
    const issue = this.issueQuery.data();
    return issue
      ? this.attachmentsAdapters.issue(issue.project.slug, issue.businessId)
      : null;
  });

  onUpdateAssignee(id: string) {
    this.store.updateIssueMutation.mutate({ payload: { assignee: id } });
  }

  onUpdateDescription(description: string) {
    this.store.updateIssueMutation.mutate({ payload: { description } });
  }

  onIssueUpdate(update: UpdateIssueDto) {
    this.store.updateIssueMutation.mutate({ payload: update });
  }

  protected date(value: string): string {
    return new Intl.DateTimeFormat(this.locale(), {
      dateStyle: 'medium',
    }).format(new Date(value));
  }

  protected onCopyLink() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() =>
        this.toastService.success(translate('projects.secViewIssue.linkCopied'))
      );
  }

  protected onEdit() {
    const issue = this.issueQuery.data();
    if (!issue || this.dialogService.openDialogs.length > 0) {
      return;
    }
    this.dialogService
      .open<UpdateIssueDto, EditIssueDialogData>(EditIssueDialog, {
        data: { issue },
      })
      .closed.pipe(truthy())
      .subscribe(payload => this.store.updateIssueMutation.mutate({ payload }));
  }

  onAddTimeLog() {
    if (!this.issueQuery.isSuccess()) {
      return;
    }

    this.dialogService
      .open<boolean, CreateTimeLogDialogData>(CreateTimeLogDialog, {
        data: {
          issue: this.issueQuery.data(),
        },
      })
      .closed.subscribe(result => {
        if (result) {
          this.store.timeLogsSummaryQuery.refetch();
        }
      });
  }

  onDeleteIssue($event: Event): boolean {
    if (isTypingInForm($event) || !this.canEdit()) {
      return true;
    }

    if (this.dialogService.openDialogs.length > 0) {
      return true;
    }

    if (!this.issueQuery.isSuccess()) {
      return true;
    }

    const issue = this.issueQuery.data();
    this.confirmationSvc
      .open({
        title: 'Delete Issue',
        message: `Are you sure you want to delete the issue '${issue.title}'?`,
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate());
    return false;
  }
}
