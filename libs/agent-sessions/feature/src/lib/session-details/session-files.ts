import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionFileDto } from '@vuestra/agent-sessions/api';
import {
  AgentSessionsApiService,
  AgentSessionsRepository,
} from '@vuestra/agent-sessions/data-access';
import { fileSize, saveFile } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';
import { QUERY_PARAM_FILE } from '../model/route-params';
import { transcriptKind } from '../model/transcript-file';

/** The last part of the path, as a download can't create directories. */
export function downloadName(name: string): string {
  return name.slice(name.lastIndexOf('/') + 1);
}

/**
 * The files of a session, to download them as they were uploaded. Transcripts
 * can be read as well.
 */
@Component({
  selector: 'session-files',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    Icon,
    SkeletonDirective,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'agentSessions.files'">
      <vx-card-header>
        <vx-card-title>{{ t('title') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        @if (query.isError()) {
          <vx-api-error-box [query]="query" />
        } @else if (query.isLoading()) {
          <div *vxSkeleton="true; height: '48px'"></div>
        } @else {
          <ul class="flex flex-col gap-1 text-sm">
            @for (file of files(); track file.id) {
              <li class="flex items-center gap-3">
                <span class="min-w-0 flex-1 break-all">
                  @if (isTranscript(file)) {
                    <a
                      class="text-primary hover:underline"
                      [queryParams]="transcriptParams(file)"
                      [routerLink]="[
                        '/agent-sessions',
                        sessionId(),
                        'transcript',
                      ]"
                      [title]="t('read', { name: file.name })"
                      >{{ file.name }}</a
                    >
                  } @else {
                    {{ file.name }}
                  }
                </span>
                <span class="text-muted-foreground whitespace-nowrap">
                  {{ size(file.size) }}
                </span>
                <button
                  size="icon-s"
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('download', { name: file.name })"
                  [disabled]="downloading(file)"
                  [title]="t('download', { name: file.name })"
                  (click)="download.mutate(file)"
                >
                  <vx-icon size="s">download</vx-icon>
                </button>
              </li>
            } @empty {
              <li class="text-muted-foreground">{{ t('none') }}</li>
            }
          </ul>
        }
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class SessionFiles {
  readonly sessionId = input.required<string>();

  private readonly repository = inject(AgentSessionsRepository);
  private readonly service = inject(AgentSessionsApiService);

  protected readonly query = injectQuery(() =>
    this.repository.files(this.sessionId())
  );
  protected readonly files = computed(() => this.query.data()?.data ?? []);

  protected readonly download = injectMutation(() => ({
    mutationFn: async (file: AgentSessionFileDto) => {
      const content = await lastValueFrom(
        this.service.downloadFile(this.sessionId(), file.id)
      );
      saveFile(content, downloadName(file.name));
    },
    meta: {
      notify: { error: { title: 'agentSessions.files.downloadError' } },
    },
    // a new upload replaces all files, so the shown ones may be gone
    onError: () => void this.query.refetch(),
  }));

  protected readonly size = fileSize;

  protected isTranscript({ name }: AgentSessionFileDto): boolean {
    return transcriptKind(name) !== null;
  }

  protected transcriptParams({ name }: AgentSessionFileDto) {
    return { [QUERY_PARAM_FILE]: name };
  }

  protected downloading(file: AgentSessionFileDto): boolean {
    return (
      this.download.isPending() && this.download.variables()?.id === file.id
    );
  }
}
