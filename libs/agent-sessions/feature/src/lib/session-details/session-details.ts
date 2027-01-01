import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionStatusTag } from '@vuestra/agent-sessions/shared';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UntrustedMarkdown } from '../shared/untrusted-markdown';
import { SessionChildren } from './session-children';
import { SessionDetailsStore } from './session-details-store';
import { SessionFiles } from './session-files';
import { SessionMetadata } from './session-metadata';

/**
 * A session with its handoff summary first, as it is what the next person
 * needs, followed by its child sessions, files and metadata.
 */
@Component({
  selector: 'session-details',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    EmptyState,
    FeatureShellSlotImports,
    Icon,
    SkeletonDirective,
    SessionChildren,
    SessionFiles,
    SessionMetadata,
    SessionStatusTag,
    UntrustedMarkdown,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions'">
      <ng-container *vxShellTitle>
        <span *vxSkeleton="query.isLoading(); width: '300px'">
          {{ session()?.title ?? t('session') }}
        </span>
      </ng-container>

      @if (session(); as session) {
        <ng-container *vxShellTags>
          <session-status-tag [status]="session.status" />
        </ng-container>

        <ng-container *vxShellActions>
          <a
            variant="outline"
            vx-button
            [routerLink]="['/agent-sessions', session.id, 'transcript']"
          >
            <vx-icon>forum</vx-icon> {{ t('transcript.title') }}
          </a>
          @if (store.canManage()) {
            <button
              variant="outline"
              vx-button
              [disabled]="store.deleteMutation.isPending()"
              (click)="store.delete(session)"
            >
              <vx-icon>delete</vx-icon> {{ t('details.delete') }}
            </button>
            <button
              variant="outline"
              vx-button
              [disabled]="store.deleteMutation.isPending()"
              (click)="store.share(session)"
            >
              <vx-icon>group_add</vx-icon> {{ t('details.share') }}
            </button>
          }
        </ng-container>

        <div
          class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_--spacing(96)]"
        >
          <vx-card class="min-w-0">
            <vx-card-header>
              <vx-card-title>{{ t('details.handoffSummary') }}</vx-card-title>
            </vx-card-header>
            <vx-card-content>
              @if (session.handoffSummary; as summary) {
                <untrusted-markdown [content]="summary" />
              } @else {
                <p class="text-muted-foreground text-sm">
                  {{ t('details.noHandoffSummary') }}
                </p>
              }
            </vx-card-content>
          </vx-card>

          <!-- below the summary on small screens, beside everything on large -->
          <session-metadata
            class="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
            [parent]="store.parentQuery.data()"
            [session]="session"
          />

          <div class="flex min-w-0 flex-col gap-4">
            <session-children [sessionId]="session.id" />
            <session-files [sessionId]="session.id" />
          </div>
        </div>
      } @else if (notFound()) {
        <vx-empty-state
          icon="search_off"
          [text]="t('notFound.text')"
          [title]="t('notFound.title')"
        >
          <a
            routerLink="/agent-sessions"
            slot="actions"
            variant="outline"
            vx-button
          >
            {{ t('notFound.back') }}
          </a>
        </vx-empty-state>
      } @else if (query.isError()) {
        <vx-api-error-box [query]="query" />
      } @else {
        <div *vxSkeleton="true; height: '320px'"></div>
      }
    </ng-container>
  `,
  providers: [SessionDetailsStore],
  host: { class: 'block' },
})
export class SessionDetails {
  protected readonly store = inject(SessionDetailsStore);

  protected readonly query = this.store.sessionQuery;
  protected readonly session = computed(() => this.query.data());
  /** Missing sessions and those the user may not read answer the same. */
  protected readonly notFound = computed(
    () => this.query.error()?.status === 404
  );

  constructor() {
    injectBreadcrumbLabel(() => this.session()?.title, { parent: true });
  }
}
