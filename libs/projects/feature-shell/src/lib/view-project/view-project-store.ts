import { inject, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { CreateWorkflowDto, ProjectDto } from '@eam-js/projects/api';
import { ProjectsRepository } from '@eam-js/projects/data-access';
import { injectParams } from '@eam-js/utilities/inject';
import { truthy } from '@eam-js/utilities/rxjs';
import { CreateIssueDialog } from '../dialogs/create-issue-dialog';
import { CreateMilestoneDialog } from '../dialogs/create-milestone-dialog';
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

  readonly milestonesQuery = injectQuery(() =>
    this.projectsRepository.milestones(this.projectSlug())
  );

  readonly workflowQuery = injectQuery(() =>
    this.projectsRepository.workflow(this.projectQuery.data()?.workflowId ?? '')
  );

  readonly deleteMutation = injectMutation(() =>
    this.projectsRepository.deleteProject()
  );

  readonly createWorkflowMutation = injectMutation(() =>
    this.projectsRepository.createWorkflow()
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

  openCreateMilestoneDialog(project: ProjectDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService
      .open(CreateMilestoneDialog, {
        injector: this.injector,
        data: { project },
      })
      .closed.pipe(truthy())
      .subscribe(() => this.milestonesQuery.refetch());
  }

  createWorkflow(workflow: CreateWorkflowDto) {
    this.createWorkflowMutation.mutate(workflow, {
      onSuccess: () => this.workflowQuery.refetch(),
    });
  }
}
