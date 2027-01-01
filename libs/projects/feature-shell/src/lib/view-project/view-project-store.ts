import { computed, inject, Injector, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AccessDto, includesPermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';
import { ShareDialog, ShareDialogData } from '@vuestra/access/shared';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { injectMutation, injectQuery, QueryClient } from '@vuestra/core/http';
import { translate } from '@vuestra/core/i18n';
import {
  CreateWorkflowDto,
  MilestoneDto,
  ProjectDto,
} from '@vuestra/projects/api';
import { PersonsRepository } from '@vuestra/persons/data-access';
import {
  PROJECT_ISSUES_KEYS,
  ProjectIssuesApiService,
  PROJECTS_KEYS,
  ProjectsApiService,
  ProjectsRepository,
} from '@vuestra/projects/data-access';
import { personName } from '@vuestra/projects/shared';
import { injectParams } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import {
  EditProjectDialog,
  EditProjectDialogData,
} from '../dialogs/edit-project-dialog';
import {
  MilestoneDialog,
  MilestoneDialogData,
} from '../dialogs/milestone-dialog';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ViewProjectStore {
  private readonly injector = inject(Injector);
  private readonly permissions = inject(PermissionsService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly projectsRepository = inject(ProjectsRepository);
  private readonly personsRepository = inject(PersonsRepository);
  private readonly projectIssuesApiService = inject(ProjectIssuesApiService);

  private readonly projectSlug = injectParams<string>(PATH_PARAM_PROJECT_SLUG, {
    required: true,
  });

  /** Whether an issue is open in the sidebar of a board. */
  readonly issueSidebarOpen = signal(false);

  readonly projectQuery = injectQuery(() =>
    this.projectsRepository.project(this.projectSlug())
  );

  private readonly myPermission = computed(
    () => this.projectQuery.data()?.myPermission
  );
  /** Whether the user may change the project and its content. */
  readonly canEdit = computed(() =>
    includesPermission(this.myPermission(), 'WRITE')
  );
  /** Whether the user may share and delete the project. */
  readonly canManage = computed(() =>
    includesPermission(this.myPermission(), 'MANAGE')
  );
  readonly canCreateIssues = computed(
    () => this.canEdit() && this.permissions.has('issues.create')
  );

  /** The most recently updated issues; its total counts all issues. */
  readonly issuesQuery = injectQuery(() =>
    this.projectsRepository.issues(this.projectSlug())
  );

  /** Open issues (to do and in progress) for the counts of the overview. */
  readonly openIssuesQuery = injectQuery(() => ({
    queryKey: [...PROJECT_ISSUES_KEYS.issues(this.projectSlug()), 'open'],
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug(), {
          category: ['TODO', 'IN_PROGRESS'],
          $top: 1000,
        })
      ),
  }));

  /** Done issues; only the total is used. */
  readonly doneIssuesQuery = injectQuery(() => ({
    queryKey: [...PROJECT_ISSUES_KEYS.issues(this.projectSlug()), 'done'],
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug(), {
          category: ['DONE'],
          $top: 1,
        })
      ),
  }));

  /** Open issues in the backlog of a Scrum project; only the total is used. */
  readonly backlogIssuesQuery = injectQuery(() => ({
    queryKey: [
      ...PROJECT_ISSUES_KEYS.issues(this.projectSlug()),
      'backlog',
      'count',
    ],
    queryFn: () =>
      lastValueFrom(
        this.projectIssuesApiService.read(this.projectSlug(), {
          backlog: true,
          category: ['TODO', 'IN_PROGRESS'],
          $top: 1,
        })
      ),
    enabled: !!this.projectQuery.data()?.scrumEnabled,
  }));

  private readonly creatorQuery = injectQuery(() => {
    const creator = this.projectQuery.data()?.creator ?? '';
    return { ...this.personsRepository.person(creator), enabled: !!creator };
  });
  /**
   * Full name of the creator, `undefined` until it is loaded; the ID if the
   * person can't be loaded.
   */
  readonly creatorName = computed(() => {
    const person = this.creatorQuery.data();
    if (person) {
      return personName(person);
    }
    return this.creatorQuery.isError()
      ? this.projectQuery.data()?.creator
      : undefined;
  });

  readonly commentsQuery = injectQuery(() =>
    this.projectsRepository.comments(this.projectSlug())
  );

  readonly milestonesQuery = injectQuery(() =>
    this.projectsRepository.milestones(this.projectSlug())
  );

  readonly workflowsQuery = injectQuery(() =>
    this.projectsRepository.workflows()
  );

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  readonly createWorkflowMutation = injectMutation(() =>
    this.projectsRepository.createWorkflow()
  );

  readonly updateProjectMutation = injectMutation(() =>
    this.projectsRepository.updateProject()
  );

  readonly finishMilestoneMutation = injectMutation(() =>
    this.projectsRepository.finishMilestone()
  );

  readonly reopenMilestoneMutation = injectMutation(() =>
    this.projectsRepository.reopenMilestone()
  );

  readonly deleteMilestoneMutation = injectMutation(() =>
    this.projectsRepository.deleteMilestone()
  );

  deleteProjectConfirmation(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.confirmationService
      .open({
        title: 'projects.notifications.deleteProject.title',
        message: 'projects.notifications.deleteProject.message',
        params: {
          project,
        },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(project, {
          onSuccess: () => this.router.navigate(['/projects']),
        })
      );
  }

  /** Opens the dialog to change owner, visibility and entries. */
  openShareDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    const { slug } = project;
    this.dialogService
      .open<AccessDto, ShareDialogData>(ShareDialog, {
        injector: this.injector,
        data: {
          name: project.title,
          adapter: {
            queryKey: PROJECTS_KEYS.access(slug),
            read: () => this.projectsApiService.readAccess(slug),
            update: access =>
              this.projectsApiService.updateAccess(slug, access),
            transferOwnership: owner =>
              this.projectsApiService.transferOwnership(slug, owner),
          },
        },
      })
      .closed.pipe(truthy())
      .subscribe(access => this.onShared(access));
  }

  /** Opens the edit dialog, with the focus on the given field if set. */
  openEditProjectDialog(project: ProjectDto, focus?: 'manager') {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService.open<boolean, EditProjectDialogData>(EditProjectDialog, {
      injector: this.injector,
      data: { project },
      ...(focus ? { autoFocus: `#${focus}` } : {}),
    });
  }

  openCreateIssueDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open(CreateIssueDialog, {
        injector: this.injector,
        data: { project },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.issuesQuery.refetch());
  }

  /** Opens the dialog to create a milestone, or to edit the given one. */
  openMilestoneDialog(project: ProjectDto, milestone?: MilestoneDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open<boolean, MilestoneDialogData>(MilestoneDialog, {
        injector: this.injector,
        data: { project, milestone },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.milestonesQuery.refetch());
  }

  /** Finishes an open milestone, or reopens a finished one. */
  toggleMilestoneFinished(project: ProjectDto, milestone: MilestoneDto) {
    const mutation = milestone.closed
      ? this.reopenMilestoneMutation
      : this.finishMilestoneMutation;
    mutation.mutate({ project, milestone });
  }

  deleteMilestoneConfirmation(project: ProjectDto, milestone: MilestoneDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.confirmationService
      .open({
        title: 'projects.notifications.deleteMilestone.title',
        message: 'projects.notifications.deleteMilestone.message',
        params: { milestone },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMilestoneMutation.mutate({ project, milestone })
      );
  }

  private async onShared(access: AccessDto) {
    this.toastService.success({
      title: translate('projects.notifications.projectShared.title'),
      message: translate('projects.notifications.projectShared.message'),
    });
    // without access any more, reloading the project would answer 404
    if (!access.myPermission) {
      await this.router.navigate(['/projects']);
    }
    this.queryClient.invalidateQueries({ queryKey: PROJECTS_KEYS.all() });
  }

  attachWorkflow(project: ProjectDto, workflowId: string) {
    this.updateProjectMutation.mutate({
      projectSlug: project.slug,
      payload: { workflowId },
    });
  }

  createAndAttachWorkflow(project: ProjectDto, workflow: CreateWorkflowDto) {
    this.createWorkflowMutation.mutate({
      workflow,
      projectSlug: project.slug,
    });
  }
}
