import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgentSessionDto, TokenUsageDto } from '@vuestra/agent-sessions/api';
import { SessionLink } from '@vuestra/agent-sessions/shared';
import { CardImports } from '@vuestra/components/card';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDecimalPipe } from '@vuestra/core/l10n';
import { sessionDuration } from '../model/duration';

const TOKEN_KINDS: readonly (keyof TokenUsageDto)[] = [
  'input',
  'output',
  'cacheRead',
  'cacheWrite',
];

/** Metadata, links, token usage and parent of a session; missing ones are left out. */
@Component({
  selector: 'session-metadata',
  imports: [
    RouterLink,
    TranslocoDirective,
    TranslocoDecimalPipe,
    CardImports,
    DateTimeDisplayComponent,
    SessionLink,
  ],
  template: `
    <vx-card *transloco="let t; prefix: 'agentSessions.metadata'">
      <vx-card-header>
        <vx-card-title>{{ t('title') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        @let data = session();
        <dl
          class="[&_dt]:text-muted-foreground grid grid-cols-[--spacing(28)_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm [&_dd]:break-words"
        >
          @if (data.agentRole) {
            <dt>{{ t('role') }}</dt>
            <dd>{{ data.agentRole }}</dd>
          }
          @if (data.projectSlug) {
            <dt>{{ t('project') }}</dt>
            <dd>
              <a
                class="text-primary hover:underline"
                [routerLink]="['/projects', data.projectSlug]"
              >
                {{ data.projectSlug }}
              </a>
            </dd>
          }
          @if (data.repository) {
            <dt>{{ t('repository') }}</dt>
            <dd>{{ data.repository }}</dd>
          }
          @if (data.branch) {
            <dt>{{ t('branch') }}</dt>
            <dd>{{ data.branch }}</dd>
          }
          <dt>{{ t('start') }}</dt>
          <dd><vx-date-time [date]="data.startTime" /></dd>
          @if (data.endTime) {
            <dt>{{ t('end') }}</dt>
            <dd><vx-date-time [date]="data.endTime" /></dd>
          }
          @if (duration(); as duration) {
            <dt>{{ t('duration') }}</dt>
            <dd class="tabular-nums">{{ duration }}</dd>
          }
          <dt>{{ t('tool') }}</dt>
          <dd>{{ data.tool }} {{ data.toolVersion }}</dd>
          @if (data.model) {
            <dt>{{ t('model') }}</dt>
            <dd>{{ data.model }}</dd>
          }
          <dt>{{ t('externalId') }}</dt>
          <dd>{{ data.externalId }}</dd>
          @if (parent(); as parent) {
            <dt>{{ t('parent') }}</dt>
            <dd>
              <a
                class="text-primary hover:underline"
                [routerLink]="['/agent-sessions', parent.id]"
              >
                {{ parent.title }}
              </a>
            </dd>
          }
          <dt>{{ t('links') }}</dt>
          <dd class="flex flex-wrap items-center gap-1">
            @for (link of data.links; track $index) {
              <session-link [link]="link" />
            } @empty {
              <span class="text-muted-foreground">{{ t('noLinks') }}</span>
            }
          </dd>
          @for (count of tokens(); track count.kind) {
            <dt>{{ t('tokens.' + count.kind) }}</dt>
            <dd class="tabular-nums">{{ count.value | translocoDecimal }}</dd>
          } @empty {
            <dt>{{ t('tokens.title') }}</dt>
            <dd class="text-muted-foreground">{{ t('tokens.none') }}</dd>
          }
        </dl>
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class SessionMetadata {
  readonly session = input.required<AgentSessionDto>();
  /** The session that started this one, if the user may read it. */
  readonly parent = input<AgentSessionDto>();

  protected readonly duration = computed(() => sessionDuration(this.session()));
  /** The known numbers of tokens; 0 is known as well. */
  protected readonly tokens = computed(() => {
    const usage = this.session().tokenUsage;
    return TOKEN_KINDS.flatMap(kind => {
      const value = usage?.[kind];
      return typeof value === 'number' ? [{ kind, value }] : [];
    });
  });
}
