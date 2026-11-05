import { inject, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import {
  CreateWorkflowDto,
  MilestoneDto,
  ProjectDto,
} from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { injectParams } from '@vuestra/utilities/inject';
import { truthy } from '@vuestra/utilities/rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import {
  MilestoneDialog,
  MilestoneDialogData,
} from '../dialogs/milestone-dialog';
import { PATH_PARAM_PROJECT_SLUG } from '../routes';

export class ViewProjectStore {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly projectsRepository = inject(ProjectsRepository);

  private readonly projectSlug = injectParams<string>(PATH_PARAM_PROJECT_SLUG, {
    required: true,
  });

  readonly projectQuery = injectQuery(() =>
    this.projectsRepository.project(this.projectSlug())
  );

  readonly issuesQuery = injectQuery(() =>
    this.projectsRepository.issues(this.projectSlug())
  );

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
