import { inject, Injector } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { SprintDto } from '@vuestra/projects/api';
import { ProjectSprintsApiService } from '@vuestra/projects/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import {
  CompleteSprintDialog,
  CompleteSprintDialogData,
} from '../dialogs/sprint-dialogs/complete-sprint-dialog';
import {
  SprintDialog,
  SprintDialogData,
} from '../dialogs/sprint-dialogs/sprint-dialog';
import {
  toCreateSprint,
  toUpdateSprint,
} from '../dialogs/sprint-dialogs/sprint-dialogs-model';
import {
  StartSprintDialog,
  StartSprintDialogData,
} from '../dialogs/sprint-dialogs/start-sprint-dialog';
import { ProjectScrumStore } from './project-scrum-store';
import { ScrumIssue, sumEstimation } from './scrum-layout';

/**
 * Creates, edits, starts, completes and deletes the sprints of the
 * {@link ProjectScrumStore} with the sprint dialogs.
 */
export class ProjectSprintActions {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly sprintsApiService = inject(ProjectSprintsApiService);
  private readonly store = inject(ProjectScrumStore);

  /** Opens the dialog to create a sprint, or to edit the given one. */
  openSprintDialog(sprint?: SprintDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    const slug = this.store.projectSlug();
    const data: SprintDialogData = {
      sprint,
      save: async model => {
        if (sprint) {
          await lastValueFrom(
            this.sprintsApiService.update(
              slug,
              sprint.id,
              createPayload(toUpdateSprint(model))
            )
          );
        } else {
          await lastValueFrom(
            this.sprintsApiService.create(
              slug,
              createPayload(toCreateSprint(model))
            )
          );
        }
        await this.store.refreshSprints();
      },
    };
    this.dialogService.open(SprintDialog, { injector: this.injector, data });
  }

  openStartDialog(sprint: SprintDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    const issues = this.store
      .issues()
      .filter(issue => issue.sprintId === sprint.id);
    const data: StartSprintDialogData = {
      sprint,
      issues: { issues: issues.length, estimation: sumEstimation(issues) },
      start: async start => {
        await lastValueFrom(
          this.sprintsApiService.start(
            this.store.projectSlug(),
            sprint.id,
            createPayload(start)
          )
        );
        await this.store.refreshSprints();
      },
    };
    this.dialogService.open(StartSprintDialog, {
      injector: this.injector,
      data,
    });
  }

  openCompleteDialog(sprint: SprintDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    const doneStateIds = this.store.doneStateIds();
    const issues = this.store
      .issues()
      .filter(issue => issue.sprintId === sprint.id);
    const isDone = (issue: ScrumIssue) =>
      !!issue.workflowStateId && doneStateIds.has(issue.workflowStateId);
    const done = issues.filter(isDone);
    const unfinished = issues.filter(issue => !isDone(issue));
    const data: CompleteSprintDialogData = {
      sprint,
      done: { issues: done.length, estimation: sumEstimation(done) },
      unfinished: {
        issues: unfinished.length,
        estimation: sumEstimation(unfinished),
      },
      plannedSprints: this.store.plannedSprints(),
      complete: async complete => {
        await lastValueFrom(
          this.sprintsApiService.complete(
            this.store.projectSlug(),
            sprint.id,
            createPayload(complete)
          )
        );
        await this.store.refreshSprints();
      },
    };
    this.dialogService.open(CompleteSprintDialog, {
      injector: this.injector,
      data,
    });
  }

  /** Deletes a planned sprint after confirmation; its issues go back to the backlog. */
  deleteSprint(sprint: SprintDto) {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    this.confirmationService
      .open({
        title: 'projects.notifications.deleteSprint.title',
        message: 'projects.notifications.deleteSprint.message',
        params: { sprint },
      })
      .pipe(truthy())
      .subscribe(async () => {
        try {
          await lastValueFrom(
            this.sprintsApiService.delete(this.store.projectSlug(), sprint.id)
          );
          await this.store.refreshSprints();
        } catch (error: unknown) {
          this.toastService.error({
            title: 'projects.notifications.deleteSprint.errorTitle',
            message: (error as ApiError).message,
          });
        }
      });
  }
}
