import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  createPayload,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateProjectAttachmentDto,
  ProjectAttachmentDto,
  ProjectAttachmentsApi,
} from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_ATTACHMENTS_KEYS = {
  all: () => ['projectAttachments'] as const,
  project: (projectSlug: string) =>
    [...PROJECT_ATTACHMENTS_KEYS.all(), 'project', projectSlug] as const,
  issue: (projectSlug: string, businessId: string) =>
    [
      ...PROJECT_ATTACHMENTS_KEYS.all(),
      'issue',
      projectSlug,
      businessId,
    ] as const,
};

/**
 * Manages the attachments of projects and of their issues. The backend lists
 * at most 1000 attachments, newest first, so lists are not paged.
 */
@Service()
export class ProjectAttachmentsApiService {
  private readonly rb = inject(RequestBuilder);

  list(projectSlug: string): Observable<CollectionDto<ProjectAttachmentDto>> {
    return this.rb.get<CollectionDto<ProjectAttachmentDto>>(
      ProjectAttachmentsApi.QUERY_ATTACHMENTS,
      {
        path: { projectSlug },
      }
    );
  }

  download(projectSlug: string, id: string): Observable<Blob> {
    return this.rb.get<Blob>(ProjectAttachmentsApi.QUERY_DOWNLOAD, {
      responseType: 'blob',
      path: { projectSlug, id },
    });
  }

  upload(
    projectSlug: string,
    file: File,
    displayName?: string
  ): Observable<ProjectAttachmentDto> {
    return this.post(
      ProjectAttachmentsApi.COMMAND_ATTACHMENTS,
      { projectSlug },
      file,
      displayName
    );
  }

  remove(projectSlug: string, id: string): Observable<void> {
    return this.rb.delete<void>(ProjectAttachmentsApi.COMMAND_ATTACHMENT, {
      path: { projectSlug, id },
    });
  }

  listForIssue(
    projectSlug: string,
    businessId: string
  ): Observable<CollectionDto<ProjectAttachmentDto>> {
    return this.rb.get<CollectionDto<ProjectAttachmentDto>>(
      ProjectAttachmentsApi.QUERY_ISSUE_ATTACHMENTS,
      {
        path: { projectSlug, businessId },
      }
    );
  }

  downloadForIssue(
    projectSlug: string,
    businessId: string,
    id: string
  ): Observable<Blob> {
    return this.rb.get<Blob>(ProjectAttachmentsApi.QUERY_ISSUE_DOWNLOAD, {
      responseType: 'blob',
      path: { projectSlug, businessId, id },
    });
  }

  uploadForIssue(
    projectSlug: string,
    businessId: string,
    file: File,
    displayName?: string
  ): Observable<ProjectAttachmentDto> {
    return this.post(
      ProjectAttachmentsApi.COMMAND_ISSUE_ATTACHMENTS,
      { projectSlug, businessId },
      file,
      displayName
    );
  }

  removeForIssue(
    projectSlug: string,
    businessId: string,
    id: string
  ): Observable<void> {
    return this.rb.delete<void>(
      ProjectAttachmentsApi.COMMAND_ISSUE_ATTACHMENT,
      {
        path: { projectSlug, businessId, id },
      }
    );
  }

  /**
   * The backend takes the original name and MIME type of the attachment from
   * the `file` part, so only the display name is sent in the `payload` part.
   */
  private post(
    url: string,
    path: Record<string, string>,
    file: File,
    displayName?: string
  ): Observable<ProjectAttachmentDto> {
    const data = new FormData();
    data.append('file', file, file.name);
    data.append(
      'payload',
      JSON.stringify(createPayload<CreateProjectAttachmentDto>({ displayName }))
    );

    return this.rb
      .post<
        ProcessResponseDto<ProjectAttachmentDto>,
        FormData
      >(url, { value: data }, { path })
      .pipe(map(response => response.data));
  }
}
