import { Component, input } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UntrustedMarkdown } from './untrusted-markdown';

/** The handoff summary of a session, or the text that there is none. */
@Component({
  selector: 'handoff-summary',
  imports: [TranslocoDirective, CardImports, UntrustedMarkdown],
  template: `
    <vx-card *transloco="let t; prefix: 'agentSessions.details'">
      <vx-card-header>
        <vx-card-title>{{ t('handoffSummary') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        @if (content(); as content) {
          <untrusted-markdown [content]="content" />
        } @else {
          <p class="text-muted-foreground text-sm">
            {{ t('noHandoffSummary') }}
          </p>
        }
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class HandoffSummary {
  /** Markdown written by the agent, so its content is not trusted. */
  readonly content = input.required<string | null | undefined>();
}
