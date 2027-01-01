import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { AgentSessionsRepository } from '@vuestra/agent-sessions/data-access';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { focusFirstInvalidField } from '@vuestra/components/form-field';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Searches a session and links it to an issue. */
@Component({
  selector: 'link-session-form',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    LoadingButtonDirective,
    Select,
    SelectLabelDef,
    SelectOptionDef,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'agentSessionsShared.issueSessions.form'"
      class="flex flex-col gap-2"
      [formRoot]="form"
    >
      <vx-select
        bindLabel="title"
        [ariaLabel]="t('session')"
        [filterLocally]="false"
        [formField]="form.session"
        [items]="options()"
        [loading]="query.isFetching()"
        [loadingText]="t('loading')"
        [notFoundText]="t(query.isError() ? 'error' : 'notFound')"
        [placeholder]="t('placeholder')"
        [searchPlaceholder]="t('search')"
        [(expanded)]="expanded"
        (search)="search.set($event.trim())"
      >
        <ng-template let-session vxSelectLabel>{{ session.title }}</ng-template>
        <ng-template let-session vxSelectOption>
          <span class="flex min-w-0 flex-col">
            <span class="truncate">{{ session.title }}</span>
            <!-- titles can be the same -->
            <span class="text-muted-foreground flex gap-2 text-xs">
              @if (session.agentRole; as role) {
                <span class="truncate">{{ role }}</span>
              }
              <vx-date-time class="shrink-0" [date]="session.startTime" />
            </span>
          </span>
        </ng-template>
      </vx-select>

      <div class="flex justify-end gap-2">
        <button
          type="button"
          variant="secondary"
          vx-button
          (click)="closed.emit()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="linkMutation.isPending()"
          [loading]="linkMutation.isPending()"
        >
          {{ t('link') }}
        </button>
      </div>
    </form>
  `,
  host: { class: 'block' },
})
export class LinkSessionForm {
  /** ID of the Vuestra issue, not its key. */
  readonly issueId = input.required<string>();
  /** Number of sessions that are linked to the issue already. */
  readonly linked = input(0);

  /** The session is linked, or the user cancelled. */
  readonly closed = output<void>();

  private readonly repository = inject(AgentSessionsRepository);

  protected readonly expanded = signal(false);
  protected readonly search = signal('');

  protected readonly query = injectQuery(() => ({
    ...this.repository.linkableSessions(this.search(), this.linked()),
    enabled: this.expanded(),
  }));
  protected readonly options = computed(() =>
    (this.query.data()?.data ?? []).filter(
      ({ links }) =>
        !(links ?? []).some(({ issueId }) => issueId === this.issueId())
    )
  );

  protected readonly linkMutation = injectMutation(() =>
    this.repository.linkIssue()
  );

  private readonly model = signal<{ session: AgentSessionDto | null }>({
    session: null,
  });
  protected readonly form = form(
    this.model,
    path => {
      required(path.session);
    },
    {
      submission: {
        action: async field => this.link(field().value().session),
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  private link(session: AgentSessionDto | null) {
    if (!session || this.linkMutation.isPending()) {
      return;
    }
    // not called any more if the form was closed in the meantime
    this.linkMutation.mutate(
      { session, issueId: this.issueId() },
      { onSuccess: () => this.closed.emit() }
    );
  }
}
