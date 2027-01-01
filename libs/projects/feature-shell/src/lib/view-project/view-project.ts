import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellActions,
  FeatureShellDescription,
  FeatureShellMenubar,
  FeatureShellTags,
  FeatureShellTitle,
} from '@vuestra/components/feature-shell-container';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TabNavImports } from '@vuestra/components/tabs';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoPipe } from '@vuestra/core/i18n';
import { injectLocale } from '@vuestra/core/l10n';
import { ProjectTypeMapping } from '@vuestra/projects/api';
import { ProjectStatusTag, ProjectTypeTag } from '@vuestra/projects/ui';
import { parseISO } from 'date-fns';
import { filter, map } from 'rxjs';
import { registerProjectCommands } from './project-commands';
import { ViewProjectStore } from './view-project-store';

/**
 * Tabs with a primary action of their own, e.g. "Complete sprint"; "New
 * issue" is outline there. Elsewhere, "New issue" stays the primary.
 */
const TABS_WITH_PRIMARY = ['backlog', 'sprint', 'milestones'];

/**
 * Tabs that fill the height of the page with content that scrolls itself. This
 * content needs a zero flex basis and a minimum height: the basis keeps its
 * full height from growing the page, and the page scrolls only when the
 * minimum does not fit. All other tabs grow with their content.
 */
const TABS_FILLING_PAGE = ['boards', 'sprint'];

@Component({
  selector: 'view-project',
  imports: [
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
    TranslocoPipe,
    Button,
    FeatureShellActions,
    FeatureShellDescription,
    FeatureShellMenubar,
    FeatureShellTags,
    FeatureShellTitle,
    Icon,
    MenuImports,
    NotificationBox,
    SkeletonDirective,
    TabNavImports,
    Tag,
    ProjectStatusTag,
    ProjectTypeTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="projectQuery.isLoading(); width: '200px'">
          {{ projectQuery.data()?.title }}
        </span>
      </ng-container>

      @if (projectQuery.data(); as project) {
        <ng-container *vxShellTags>
          <project-type-tag [type]="project.type" />
          <project-status-tag [state]="project.state" />
          @if (project.scrumEnabled) {
            <vx-tag outline>{{ t('scrum') }}</vx-tag>
          }
        </ng-container>
      }

      @if (!projectQuery.isError()) {
        <!-- keeps its line while loading, so the tabs don't move -->
        <ng-container *vxShellDescription>
          <span *vxSkeleton="!description(); width: '320px'; height: '20px'">
            @if (description(); as text) {
              {{
                t(text.key, {
                  type: text.type | transloco,
                  creator: text.creator,
                  date: text.date,
                })
              }}
            }
          </span>
        </ng-container>
      }

      <ng-container *vxShellActions>
        @let loading = projectQuery.isLoading();
        @let unavailable = !projectQuery.isSuccess();
        @if (loading || canManage()) {
          <button
            *vxSkeleton="loading; type: 'vx-btn'"
            size="icon"
            variant="outline"
            vx-button
            [attr.aria-label]="t('moreActions')"
            [vxMenuTrigger]="projectMenu"
            [vxMenuTriggerDisabled]="unavailable"
          >
            <vx-icon size="s">more_horiz</vx-icon>
          </button>
          <vx-menu #projectMenu="ngMenu">
            <ng-template ngMenuContent>
              <button
                value="delete"
                variant="destructive"
                vxMenuItem
                (click)="onDeleteProject($event)"
              >
                <vx-icon size="s">delete</vx-icon>
                <span>{{ t('delete') }}</span>
              </button>
            </ng-template>
          </vx-menu>
          <button
            *vxSkeleton="loading; type: 'vx-btn'"
            variant="outline"
            vx-button
            [disabled]="unavailable"
            (click)="onShareProject()"
          >
            <vx-icon>group_add</vx-icon> {{ t('share') }}
          </button>
        }
        @if (loading || canEdit()) {
          <button
            *vxSkeleton="loading; type: 'vx-btn'"
            variant="outline"
            vx-button
            [disabled]="unavailable"
            (click)="onEditProject()"
          >
            <vx-icon>edit</vx-icon> {{ t('edit') }}
          </button>
        }
        @if (loading || canCreateIssues()) {
          <button
            *vxSkeleton="loading; type: 'vx-btn'"
            vx-button
            [disabled]="unavailable"
            [variant]="newIssueVariant()"
            (click)="onCreateIssue($event)"
          >
            <vx-icon>add</vx-icon> {{ t('newIssue') }}
          </button>
        }
      </ng-container>

      <nav
        *vxShellMenubar
        class="-ml-3"
        variant="underline"
        vx-tab-nav-bar
        [attr.aria-label]="projectQuery.data()?.title"
      >
        <a routerLink="details" vxTabLink>{{ t('overview') }}</a>
        <a routerLink="issues" vxTabLink>
          {{ t('issues') }}
          @if (issueCount() !== null) {
            <span class="tab-count">{{ issueCount() }}</span>
          }
        </a>
        <a routerLink="boards" vxTabLink>{{ t('board') }}</a>
        @if (projectQuery.data()?.scrumEnabled) {
          <a routerLink="backlog" vxTabLink>
            {{ t('backlog') }}
            @if (backlogCount() !== null) {
              <span class="tab-count">{{ backlogCount() }}</span>
            }
          </a>
          <a routerLink="sprint" vxTabLink>{{ t('sprint') }}</a>
        }
        <a routerLink="milestones" vxTabLink>
          {{ t('milestones') }}
          @if (milestoneCount() !== null) {
            <span class="tab-count">{{ milestoneCount() }}</span>
          }
        </a>
        <a routerLink="workflow" vxTabLink>{{ t('workflow') }}</a>
      </nav>

      @if (projectQuery.isSuccess() && !projectQuery.data().workflowId) {
        <vx-notification-box class="mb-4" type="info">
          {{ t(canEdit() ? 'no-workflow-assigned' : 'noWorkflowReadonly') }}
        </vx-notification-box>
      }

      <router-outlet />
    </ng-container>
  `,
  styles: `
    .tab-count {
      margin-inline-start: 6px;
      padding: 0 6px;
      border-radius: 9999px;
      background: var(--muted);
      color: var(--muted-foreground);
      font-size: 0.75rem;
      line-height: 1.125rem;
      font-variant-numeric: tabular-nums;
    }
  `,
  providers: [ViewProjectStore],
  host: {
    '[class]': "fillsPage() ? 'flex h-full flex-col' : 'block'",
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteKey($event)',
  },
})
export class ViewProject {
  private readonly store = inject(ViewProjectStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly locale = injectLocale();

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly canEdit = this.store.canEdit;
  protected readonly canManage = this.store.canManage;
  protected readonly canCreateIssues = this.store.canCreateIssues;

  constructor() {
    // the project route groups its views and issues, see the routes
    injectBreadcrumbLabel(() => this.projectQuery.data()?.title, {
      parent: true,
    });
    registerProjectCommands(
      () => this.projectQuery.data(),
      project => this.store.openCreateIssueDialog(project)
    );
  }

  private readonly url = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  /** Path of the open tab, e.g. `details`. */
  protected readonly activeTab = computed(() => {
    this.url();
    return this.route.firstChild?.snapshot.url[0]?.path ?? 'details';
  });
  protected readonly newIssueVariant = computed(() =>
    TABS_WITH_PRIMARY.includes(this.activeTab()) ? 'outline' : 'default'
  );
  protected readonly fillsPage = computed(() =>
    TABS_FILLING_PAGE.includes(this.activeTab())
  );

  protected readonly issueCount = computed(
    () => this.store.issuesQuery.data()?.meta.totalCount ?? null
  );
  protected readonly backlogCount = computed(
    () => this.store.backlogIssuesQuery.data()?.meta.totalCount ?? null
  );
  protected readonly milestoneCount = computed(
    () => this.store.milestonesQuery.data()?.meta.totalCount ?? null
  );

  /**
   * Values of the description, "{Type} project in sprints. Created by
   * {creator} on {date}."; `null` until project and creator are loaded. The
   * template translates it, as the texts of a new language load after the
   * locale has changed.
   */
  protected readonly description = computed(() => {
    const project = this.projectQuery.data();
    const creator = this.store.creatorName();
    if (!project || !creator) {
      return null;
    }
    const date = new Intl.DateTimeFormat(this.locale(), {
      dateStyle: 'medium',
    }).format(parseISO(project.created));
    return {
      key: project.scrumEnabled ? 'descriptionScrum' : 'description',
      type: ProjectTypeMapping[project.type],
      creator,
      date,
    };
  });

  onEditProject() {
    const project = this.projectQuery.data();
    if (project) {
      this.store.openEditProjectDialog(project);
    }
  }

  onShareProject() {
    const project = this.projectQuery.data();
    if (project) {
      this.store.openShareDialog(project);
    }
  }

  /** On the page of an issue, the key deletes the issue, so an open one blocks it. */
  protected onDeleteKey($event: Event) {
    return this.store.issueSidebarOpen() || this.onDeleteProject($event);
  }

  onDeleteProject($event: Event) {
    if (isTypingInForm($event) || !this.canManage()) {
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
    if (isTypingInForm($event) || !this.canCreateIssues()) {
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
