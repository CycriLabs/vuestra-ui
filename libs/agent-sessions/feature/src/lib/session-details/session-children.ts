import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionsRepository } from '@vuestra/agent-sessions/data-access';
import { SessionStatusTag } from '@vuestra/agent-sessions/shared';
import { CardImports } from '@vuestra/components/card';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { sessionDuration } from '../model/duration';

/** The sessions a session has started. */
@Component({
  selector: 'session-children',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    CardImports,
    SkeletonDirective,
    SessionStatusTag,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'agentSessions.children'">
      <vx-card-header>
        <vx-card-title>{{ t('title') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        @if (query.isError()) {
          <vx-api-error-box [query]="query" />
        } @else if (query.isLoading()) {
          <div *vxSkeleton="true; height: '48px'"></div>
        } @else {
          <ul class="flex flex-col gap-2 text-sm">
            @for (child of children(); track child.id) {
              <li class="flex items-center gap-3">
                <a
                  class="min-w-0 flex-1 truncate font-medium hover:underline"
                  [routerLink]="['/agent-sessions', child.id]"
                  [title]="child.title"
                >
                  {{ child.title }}
                </a>
                <span class="text-muted-foreground truncate">
                  {{ child.agentRole }}
                </span>
                <span class="text-muted-foreground tabular-nums">
                  {{ duration(child) }}
                </span>
                <session-status-tag [status]="child.status" />
              </li>
            } @empty {
              <li class="text-muted-foreground">{{ t('none') }}</li>
            }
          </ul>
          @if (hidden(); as count) {
            <p class="text-muted-foreground mt-2 text-sm">
              {{ t('more', { count }) }}
            </p>
          }
        }
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class SessionChildren {
  readonly sessionId = input.required<string>();

  private readonly repository = inject(AgentSessionsRepository);

  protected readonly query = injectQuery(() =>
    this.repository.children(this.sessionId())
  );
  /** Without the session itself, which can name itself as its parent. */
  protected readonly children = computed(() =>
    (this.query.data()?.data ?? []).filter(({ id }) => id !== this.sessionId())
  );
  /** Number of child sessions that are not loaded. */
  protected readonly hidden = computed(() => {
    const result = this.query.data();
    return result
      ? Math.max(0, result.meta.totalCount - result.data.length)
      : 0;
  });

  protected readonly duration = sessionDuration;
}
