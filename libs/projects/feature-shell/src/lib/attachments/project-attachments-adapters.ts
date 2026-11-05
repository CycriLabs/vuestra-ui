import { inject, Service } from '@angular/core';
import { AttachmentsAdapter } from '@vuestra/attachments/shared';
import { ApiError } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  PROJECT_ATTACHMENTS_KEYS,
  ProjectAttachmentsApiService,
} from '@vuestra/projects/data-access';
import { catchError, map, MonoTypeOperatorFunction, throwError } from 'rxjs';

/** Translation keys of the errors explained to the user. */
type AttachmentError =
  | 'projectNotFound'
  | 'issueNotFound'
  | 'attachmentNotFound'
  | 'tooLarge';

/** Creates the {@link AttachmentsAdapter}s of projects and issues. */
@Service()
export class ProjectAttachmentsAdapters {
  private readonly service = inject(ProjectAttachmentsApiService);
  private readonly transloco = inject(TranslocoService);

  /** The attachments of the project itself, not of its issues. */
  project(projectSlug: string): AttachmentsAdapter {
    return {
      queryKey: PROJECT_ATTACHMENTS_KEYS.project(projectSlug),
      list: () =>
        this.service.list(projectSlug).pipe(
          map(attachments => attachments.data),
          this.explain('projectNotFound')
        ),
      upload: (file, displayName) =>
        this.service
          .upload(projectSlug, file, displayName)
          .pipe(this.explain('projectNotFound')),
      download: attachment =>
        this.service
          .download(projectSlug, attachment.id)
          .pipe(this.explain('attachmentNotFound')),
      remove: attachment =>
        this.service
          .remove(projectSlug, attachment.id)
          .pipe(this.explain('attachmentNotFound')),
    };
  }

  /** The attachments of an issue of the project. */
  issue(projectSlug: string, businessId: string): AttachmentsAdapter {
    return {
      queryKey: PROJECT_ATTACHMENTS_KEYS.issue(projectSlug, businessId),
      list: () =>
        this.service.listForIssue(projectSlug, businessId).pipe(
          map(attachments => attachments.data),
          this.explain('issueNotFound')
        ),
      upload: (file, displayName) =>
        this.service
          .uploadForIssue(projectSlug, businessId, file, displayName)
          .pipe(this.explain('issueNotFound')),
      download: attachment =>
        this.service
          .downloadForIssue(projectSlug, businessId, attachment.id)
          .pipe(this.explain('attachmentNotFound')),
      remove: attachment =>
        this.service
          .removeForIssue(projectSlug, businessId, attachment.id)
          .pipe(this.explain('attachmentNotFound')),
    };
  }

  /**
   * Replaces the generic message of a 404 by `notFound` and of a 413 by a
   * hint on the file size.
   */
  private explain<T>(notFound: AttachmentError): MonoTypeOperatorFunction<T> {
    return catchError((error: unknown) => {
      if (
        !(error instanceof ApiError) ||
        (error.status !== 404 && error.status !== 413)
      ) {
        return throwError(() => error);
      }
      const key = error.status === 404 ? notFound : 'tooLarge';
      return throwError(
        () =>
          new ApiError(
            this.transloco.translate(`projects.attachmentErrors.${key}`),
            error.status,
            error.details,
            error.code
          )
      );
    });
  }
}
