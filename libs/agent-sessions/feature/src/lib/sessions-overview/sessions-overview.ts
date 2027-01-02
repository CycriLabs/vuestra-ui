import {
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { SessionLink, SessionStatusTag } from '@vuestra/agent-sessions/shared';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { CellDef, DataTable } from '@vuestra/components/table';
import { TagInput } from '@vuestra/components/tag-input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { sessionDuration } from '../model/duration';
import { LinkFilter } from './link-filter';
import { openSession } from './open-session';
import { SessionSidebar } from './session-sidebar';
import { SessionTokens } from './session-tokens';
import { SessionsOverviewStore } from './sessions-overview-store';

/** Links shown in a row; the details show all of them. */
const MAX_LINKS = 2;

/**
 * The sessions the user may read, with filters, pages and sorting, and the
 * opened one in a sidebar.
 */
@Component({
  selector: 'sessions-overview',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Card,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    EmptyState,
    FeatureShellSlotImports,
    FilterBar,
    Icon,
    SkeletonDirective,
    TagInput,
    LinkFilter,
    SessionLink,
    SessionSidebar,
    SessionStatusTag,
    SessionTokens,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions'">
      <ng-container *vxShellTitle>{{ t('title') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <vx-filter-bar
        class="mb-4 shrink-0"
        [label]="t('filters.label')"
        [state]="store.filters"
      >
        <vx-tag-input
          class="w-40"
          [ariaLabel]="t('filters.role')"
          [placeholder]="t('filters.role')"
          [suggestions]="store.knownRoles()"
          [value]="roles()"
          (valueChange)="store.filters.set({ role: $event })"
        />
        <link-filter
          [value]="store.filters.value().link"
          (valueChange)="store.filters.set({ link: $event })"
        />
      </vx-filter-bar>

      <!-- the page keeps its height, so list and sidebar scroll on their own;
           on a narrow window, they scroll sideways together -->
      <div class="flex min-h-80 flex-1 gap-4 overflow-x-auto">
        <div class="flex min-w-80 flex-1 flex-col">
          @if (query.isError()) {
            <vx-api-error-box [query]="query" />
          } @else if (query.isLoading()) {
            <div
              *vxSkeleton="true; repeat: 6; className: 'mb-2'; height: '48px'"
            ></div>
          } @else if (total() === 0) {
            @if (store.filters.active()) {
              <vx-empty-state
                icon="search_off"
                [actionText]="t('noMatches.clear')"
                [text]="t('noMatches.text')"
                [title]="t('noMatches.title')"
                (actionClick)="store.filters.reset()"
              />
            } @else {
              <vx-empty-state
                icon="smart_toy"
                [text]="t('empty.text')"
                [title]="t('empty.title')"
              />
            }
          } @else {
            <vx-card class="min-h-0" flush>
              <vx-data-table
                class="[&_tbody_tr]:cursor-pointer"
                [data]="sessions()"
                [loading]="query.isFetching()"
                [rowId]="rowId"
                [selected]="openRows()"
                [store]="store.table"
                [totalItems]="total()"
                (rowClick)="onOpen($event)"
              >
                <ng-template let-session vxCellDef="title">
                  <span class="flex min-w-48 items-center gap-2">
                    <a
                      class="text-foreground flex-1 font-medium hover:underline"
                      [routerLink]="['/agent-sessions', session.id]"
                      (click)="$event.stopPropagation()"
                    >
                      {{ session.title }}
                    </a>
                    @let show = t('sidebar.show', { title: session.title });
                    <button
                      #detailsButton
                      size="icon-s"
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-current]="
                        session.id === openSession.id() || null
                      "
                      [attr.aria-label]="show"
                      [attr.data-session-id]="session.id"
                      [title]="show"
                      (click)="onOpen(session); $event.stopPropagation()"
                    >
                      <vx-icon size="s">right_panel_open</vx-icon>
                    </button>
                  </span>
                </ng-template>
                <ng-template let-session vxCellDef="agentRole">
                  {{ session.agentRole || '—' }}
                </ng-template>
                <ng-template let-session vxCellDef="repository">
                  {{ session.repository || '—' }}
                </ng-template>
                <ng-template let-session vxCellDef="branch">
                  {{ session.branch || '—' }}
                </ng-template>
                <ng-template let-session vxCellDef="links">
                  <span class="flex flex-wrap items-center gap-1">
                    @for (link of shownLinks(session); track $index) {
                      <session-link
                        short
                        [link]="link"
                        (click)="$event.stopPropagation()"
                      />
                    } @empty {
                      —
                    }
                    @if (moreLinks(session); as count) {
                      <a
                        class="text-muted-foreground text-xs hover:underline"
                        [attr.aria-label]="t('links.more', { count })"
                        [routerLink]="['/agent-sessions', session.id]"
                        (click)="$event.stopPropagation()"
                      >
                        +{{ count }}
                      </a>
                    }
                  </span>
                </ng-template>
                <ng-template let-session vxCellDef="status">
                  <session-status-tag [status]="session.status" />
                </ng-template>
                <ng-template let-session vxCellDef="startTime">
                  <vx-date-time
                    class="whitespace-nowrap"
                    [date]="session.startTime"
                  />
                </ng-template>
                <ng-template let-session vxCellDef="duration">
                  <span class="whitespace-nowrap tabular-nums">
                    {{ duration(session) || '—' }}
                  </span>
                </ng-template>
                <ng-template let-session vxCellDef="totalTokens">
                  <session-tokens [usage]="session.tokenUsage" />
                </ng-template>

                <span class="text-muted-foreground text-sm" vxTableFooter>
                  {{
                    t(total() === 1 ? 'countOne' : 'count', { count: total() })
                  }}
                </span>
              </vx-data-table>
            </vx-card>
          }
        </div>

        @if (openSession.id(); as id) {
          <session-sidebar [sessionId]="id" (closed)="openSession.close()" />
        }
      </div>
    </ng-container>
  `,
  providers: [SessionsOverviewStore],
  // without the height of its content, the page fills the shell
  host: { class: 'flex h-full min-h-120 flex-col contain-size' },
})
export class SessionsOverview {
  protected readonly store = inject(SessionsOverviewStore);

  private readonly detailsButtons = viewChildren<
    string,
    ElementRef<HTMLElement>
  >('detailsButton', { read: ElementRef });
  private readonly sidebar = viewChild(SessionSidebar);
  protected readonly openSession = openSession(this.detailsButtons);

  protected readonly query = this.store.sessionsQuery;
  protected readonly sessions = computed(() => this.query.data()?.data ?? []);
  /** The row of the open session, if it is in the list. */
  protected readonly openRows = computed(() =>
    this.sessions().filter(({ id }) => id === this.openSession.id())
  );
  protected readonly total = computed(
    () => this.query.data()?.meta.totalCount ?? 0
  );
  protected readonly roles = computed(() => [
    ...this.store.filters.value().role,
  ]);

  protected readonly duration = sessionDuration;
  protected readonly rowId = (session: AgentSessionDto) => session.id;

  protected onOpen({ id }: AgentSessionDto) {
    if (id === this.openSession.id()) {
      this.sidebar()?.focus();
    } else {
      this.openSession.open(id);
    }
  }

  protected shownLinks({ links }: AgentSessionDto) {
    return (links ?? []).slice(0, MAX_LINKS);
  }

  protected moreLinks({ links }: AgentSessionDto): number {
    return Math.max(0, (links ?? []).length - MAX_LINKS);
  }
}
