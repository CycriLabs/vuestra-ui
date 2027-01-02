import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionStatusTag } from '@vuestra/agent-sessions/shared';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { onSidePanelEscape, SidePanel } from '@vuestra/components/side-panel';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { SessionMetadata } from '../session-details/session-metadata';
import { HandoffSummary } from '../shared/handoff-summary';
import { sessionQueries } from '../shared/session-queries';

/**
 * A session beside the list: title and status, the handoff summary and the
 * details. Takes the focus when it shows a session, and Escape closes it
 * unless something else handles the key. The parent has to be a flex row.
 */
@Component({
  selector: 'session-sidebar',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    Icon,
    SidePanel,
    SkeletonComponent,
    HandoffSummary,
    SessionMetadata,
    SessionStatusTag,
  ],
  template: `
    <vx-side-panel docked opened position="right" [width]="480">
      <section
        *transloco="let t; prefix: 'agentSessions'"
        #panel
        class="flex flex-col gap-4 pb-1 pl-4 outline-none"
        tabindex="-1"
        [attr.aria-busy]="sessionQuery.isLoading()"
        [attr.aria-label]="
          session()
            ? t('sidebar.label', { title: session()?.title })
            : t('session')
        "
      >
        <header
          class="bg-background sticky top-0 z-20 flex items-start gap-2 pb-2"
        >
          <div class="flex min-w-0 flex-1 flex-col items-start gap-1">
            @if (session(); as session) {
              <h2 class="max-w-full text-lg font-semibold break-words">
                {{ session.title }}
              </h2>
              <session-status-tag [status]="session.status" />
            }
          </div>
          @if (session(); as session) {
            <a
              class="text-foreground"
              size="icon"
              variant="none"
              vx-button
              [attr.aria-label]="t('sidebar.openPage')"
              [routerLink]="['/agent-sessions', session.id]"
              [title]="t('sidebar.openPage')"
            >
              <vx-icon size="s">open_in_full</vx-icon>
            </a>
          }
          <button
            size="icon"
            type="button"
            variant="none"
            vx-button
            [attr.aria-label]="t('sidebar.close')"
            [title]="t('sidebar.close')"
            (click)="closed.emit()"
          >
            <vx-icon size="s">close</vx-icon>
          </button>
        </header>

        @if (session(); as session) {
          <a
            class="self-start"
            variant="outline"
            vx-button
            [routerLink]="['/agent-sessions', session.id, 'transcript']"
          >
            <vx-icon>forum</vx-icon> {{ t('sidebar.transcript') }}
          </a>
          <handoff-summary [content]="session.handoffSummary" />
          <session-metadata [parent]="parentQuery.data()" [session]="session" />
        } @else if (notFound()) {
          <vx-empty-state
            icon="search_off"
            [text]="t('notFound.text')"
            [title]="t('notFound.title')"
          />
        } @else if (sessionQuery.isError()) {
          <vx-api-error-box [query]="sessionQuery" />
          <button
            class="self-start"
            type="button"
            variant="outline"
            vx-button
            [disabled]="sessionQuery.isFetching()"
            (click)="onRetry()"
          >
            <vx-icon size="s">refresh</vx-icon> {{ t('sidebar.retry') }}
          </button>
        } @else {
          <vx-skeleton height="150px" />
          <vx-skeleton height="400px" />
        }
      </section>
    </vx-side-panel>
  `,
  host: { class: 'contents' },
})
export class SessionSidebar {
  readonly sessionId = input.required<string>();

  readonly closed = output<void>();

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly queries = sessionQueries(this.sessionId);
  protected readonly sessionQuery = this.queries.sessionQuery;
  protected readonly parentQuery = this.queries.parentQuery;

  /** Missing sessions and those the user may not read answer the same. */
  protected readonly notFound = computed(
    () => this.sessionQuery.error()?.status === 404
  );
  // also a session that was open before and is gone by now
  protected readonly session = computed(() =>
    this.notFound() ? undefined : this.sessionQuery.data()
  );

  constructor() {
    afterRenderEffect(() => {
      this.sessionId();
      this.focus();
    });
    onSidePanelEscape(() => this.closed.emit());
  }

  protected onRetry() {
    // the button is disabled while loading and then removed
    this.focus();
    this.sessionQuery.refetch();
  }

  /** Moves the focus into the sidebar and shows its start. */
  focus() {
    const panel = this.panel()?.nativeElement;
    panel?.focus({ preventScroll: true });
    // jsdom does not scroll
    panel?.scrollIntoView?.({ block: 'start', inline: 'nearest' });
  }
}
