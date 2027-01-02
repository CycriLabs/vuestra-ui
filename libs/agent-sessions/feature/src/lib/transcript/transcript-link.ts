import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { QUERY_PARAM_ENTRY } from '../model/route-params';

/** Leads from a filtered transcript to the place of an entry in all of it. */
@Component({
  selector: 'transcript-link',
  imports: [Button, RouterLink, TranslocoPipe],
  template: `
    <a
      queryParamsHandling="merge"
      size="sm"
      variant="link"
      vx-button
      [queryParams]="params()"
      [routerLink]="[]"
    >
      {{ 'agentSessions.transcript.showInTranscript' | transloco }}
    </a>
  `,
  host: { class: 'shrink-0' },
})
export class TranscriptLink {
  readonly position = input.required<number>();

  protected readonly params = computed(() => ({
    kind: null,
    failed: null,
    [QUERY_PARAM_ENTRY]: this.position(),
  }));
}
