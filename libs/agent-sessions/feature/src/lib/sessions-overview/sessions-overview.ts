import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { Card } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { CellDef, DataTable } from '@vuestra/components/table';
import { TagInput } from '@vuestra/components/tag-input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { sessionDuration } from '../model/duration';
import { SessionLink } from '../shared/session-link';
import { SessionStatusTag } from '../shared/session-status-tag';
import { LinkFilter } from './link-filter';
import { SessionsOverviewStore } from './sessions-overview-store';

/** Links shown in a row; the details show all of them. */
const MAX_LINKS = 2;

/** The sessions the user may read, with filters, pages and sorting. */
@Component({
  selector: 'sessions-overview',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Card,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    EmptyState,
    FeatureShellSlotImports,
    FilterBar,
    SkeletonDirective,
    TagInput,
    LinkFilter,
    SessionLink,
    SessionStatusTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions'">
      <ng-container *vxShellTitle>{{ t('title') }}</ng-container>
      <ng-container *vxShellDescription>{{ t('description') }}</ng-container>

      <vx-filter-bar
        class="mb-4"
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
        <vx-card flush>
          <vx-data-table
            [data]="sessions()"
            [loading]="query.isFetching()"
            [rowId]="rowId"
            [store]="store.table"
            [totalItems]="total()"
          >
            <ng-template let-session vxCellDef="title">
              <a
                class="text-foreground block min-w-48 font-medium hover:underline"
                [routerLink]="['/agent-sessions', session.id]"
              >
                {{ session.title }}
              </a>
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
                  <session-link short [link]="link" />
                } @empty {
                  —
                }
                @if (moreLinks(session); as count) {
                  <a
                    class="text-muted-foreground text-xs hover:underline"
                    [attr.aria-label]="t('links.more', { count })"
                    [routerLink]="['/agent-sessions', session.id]"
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

            <span class="text-muted-foreground text-sm" vxTableFooter>
              {{ t(total() === 1 ? 'countOne' : 'count', { count: total() }) }}
            </span>
          </vx-data-table>
        </vx-card>
      }
    </ng-container>
  `,
  providers: [SessionsOverviewStore],
  host: { class: 'block' },
})
export class SessionsOverview {
  protected readonly store = inject(SessionsOverviewStore);

  protected readonly query = this.store.sessionsQuery;
  protected readonly sessions = computed(() => this.query.data()?.data ?? []);
  protected readonly total = computed(
    () => this.query.data()?.meta.totalCount ?? 0
  );
  protected readonly roles = computed(() => [
    ...this.store.filters.value().role,
  ]);

  protected readonly duration = sessionDuration;
  protected readonly rowId = (session: AgentSessionDto) => session.id;

  protected shownLinks({ links }: AgentSessionDto) {
    return (links ?? []).slice(0, MAX_LINKS);
  }

  protected moreLinks({ links }: AgentSessionDto): number {
    return Math.max(0, (links ?? []).length - MAX_LINKS);
  }
}
