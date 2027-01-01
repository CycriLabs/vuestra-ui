import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { includesPermission } from '@vuestra/access/api';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { AgentSessionsRepository } from '@vuestra/agent-sessions/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { provideAgentSessionsSharedI18nScope } from '../i18n';
import { SessionLink } from '../session-link';
import { SessionStatusTag } from '../session-status-tag';
import { LinkSessionForm } from './link-session-form';

const COLUMNS = 'agentSessionsShared.issueSessions.columns';

const canWrite = ({ myPermission }: AgentSessionDto) =>
  includesPermission(myPermission, 'WRITE');

/**
 * The sessions linked to a Vuestra issue as a card, the last started first.
 * Users link one of their sessions, and remove the link of those they may
 * change.
 *
 * It only knows the sessions the user may read, so it must not suggest that
 * there are others.
 */
@Component({
  selector: 'issue-sessions',
  imports: [
    RouterLink,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    CellDef,
    DataTable,
    DateTimeDisplayComponent,
    Icon,
    MenuImports,
    SkeletonDirective,
    LinkSessionForm,
    SessionLink,
    SessionStatusTag,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'agentSessionsShared.issueSessions'">
      <vx-card-header>
        <vx-card-title>{{ t('title') }}</vx-card-title>
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="showForm()"
          (click)="showForm.set(true)"
        >
          <vx-icon size="s">link</vx-icon>
          {{ t('linkSession') }}
        </button>
      </vx-card-header>
      @if (showForm()) {
        <vx-card-content>
          <link-session-form
            [issueId]="issueId()"
            [linked]="total()"
            (closed)="showForm.set(false)"
          />
        </vx-card-content>
      }
      @if (query.isError()) {
        <vx-card-content>
          <vx-api-error-box [query]="query" />
        </vx-card-content>
      } @else if (query.isPending()) {
        <vx-card-content>
          <div *vxSkeleton="true; height: '48px'"></div>
        </vx-card-content>
      } @else if (sessions().length > 0) {
        <vx-data-table
          [columns]="columns()"
          [data]="sessions()"
          [paginate]="false"
          [rowId]="rowId"
        >
          <ng-template let-session vxCellDef="title">
            <a
              class="text-foreground block min-w-36 font-medium hover:underline"
              [routerLink]="['/agent-sessions', session.id]"
            >
              {{ session.title }}
            </a>
          </ng-template>
          <ng-template let-session vxCellDef="role">
            {{ session.agentRole || '—' }}
          </ng-template>
          <ng-template let-session vxCellDef="status">
            <session-status-tag [status]="session.status" />
          </ng-template>
          <ng-template let-session vxCellDef="start">
            <vx-date-time
              class="whitespace-nowrap"
              [date]="session.startTime"
            />
          </ng-template>
          <ng-template let-session vxCellDef="pullRequests">
            <span class="flex flex-wrap items-center gap-1">
              @for (link of pullRequests(session); track link.url) {
                <session-link short [link]="link" />
              } @empty {
                —
              }
            </span>
          </ng-template>
          <ng-template let-session vxCellDef="actions">
            @if (canWrite(session)) {
              <button
                size="icon-s"
                variant="none"
                vx-button
                [attr.aria-label]="t('rowActions', { title: session.title })"
                [disabled]="unlinkMutation.isPending()"
                [vxMenuTrigger]="menu"
              >
                <vx-icon size="s">more_horiz</vx-icon>
              </button>
              <vx-menu #menu="ngMenu">
                <ng-template ngMenuContent>
                  <button
                    value="remove"
                    variant="destructive"
                    vxMenuItem
                    (click)="onRemoveLink(session)"
                  >
                    <vx-icon size="s">link_off</vx-icon>
                    <span>{{ t('removeLink') }}</span>
                  </button>
                </ng-template>
              </vx-menu>
            }
          </ng-template>
        </vx-data-table>
        @if (total() > sessions().length) {
          <vx-card-footer>
            <a
              class="text-primary text-sm hover:underline"
              routerLink="/agent-sessions"
              [queryParams]="{ link: issueId() }"
            >
              {{ t('showAll') }}
            </a>
          </vx-card-footer>
        }
      } @else if (!showForm()) {
        <vx-card-content class="text-muted-foreground text-sm">
          {{ t('none') }}
        </vx-card-content>
      }
    </vx-card>
  `,
  providers: [provideAgentSessionsSharedI18nScope()],
  host: { class: 'block' },
})
export class IssueSessions {
  /** ID of the Vuestra issue, not its key. */
  readonly issueId = input.required<string>();

  private readonly repository = inject(AgentSessionsRepository);

  protected readonly query = injectQuery(() =>
    this.repository.issueSessions(this.issueId())
  );
  protected readonly sessions = computed(() => this.query.data()?.data ?? []);
  protected readonly total = computed(
    () => this.query.data()?.meta.totalCount ?? 0
  );

  /** Closes for another issue. */
  protected readonly showForm = linkedSignal<string, boolean>({
    source: this.issueId,
    computation: () => false,
  });

  protected readonly unlinkMutation = injectMutation(() =>
    this.repository.unlinkIssue()
  );

  protected readonly columns = computed(() => {
    const columns: TableColumn<AgentSessionDto>[] = [
      templateColumn('title', `${COLUMNS}.title`),
      templateColumn('role', `${COLUMNS}.role`),
      templateColumn('status', `${COLUMNS}.status`),
      templateColumn('start', `${COLUMNS}.start`),
      templateColumn('pullRequests', `${COLUMNS}.pullRequests`),
    ];
    if (this.sessions().some(canWrite)) {
      columns.push(
        templateColumn('actions', '', { align: 'end', width: '3rem' })
      );
    }
    return columns;
  });

  protected readonly canWrite = canWrite;
  protected readonly rowId = (session: AgentSessionDto) => session.id;

  protected pullRequests({ links }: AgentSessionDto) {
    return (links ?? []).filter(({ type }) => type === 'GITHUB_PULL_REQUEST');
  }

  protected onRemoveLink(session: AgentSessionDto) {
    this.unlinkMutation.mutate({ session, issueId: this.issueId() });
  }
}
