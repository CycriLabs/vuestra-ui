import { Component, computed, input } from '@angular/core';
import { AgentSessionStatus } from '@vuestra/agent-sessions/api';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoPipe } from '@vuestra/core/i18n';

const VARIANTS: Record<AgentSessionStatus, TagVariant> = {
  RUNNING: 'info',
  COMPLETED: 'success',
  FAILED: 'error',
  CANCELLED: 'default',
};

@Component({
  selector: 'session-status-tag',
  imports: [Tag, TranslocoPipe],
  template: `
    <vx-tag outline [variant]="variant()">
      {{ 'agentSessions.status.' + status() | transloco }}
    </vx-tag>
  `,
  host: { class: 'inline-flex' },
})
export class SessionStatusTag {
  readonly status = input.required<AgentSessionStatus>();

  protected readonly variant = computed(() => VARIANTS[this.status()]);
}
