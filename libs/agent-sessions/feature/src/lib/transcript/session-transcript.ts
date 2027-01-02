import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AGENT_SESSIONS_KEYS,
  AgentSessionsApiService,
  AgentSessionsRepository,
} from '@vuestra/agent-sessions/data-access';
import { injectBreadcrumbLabel } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellSlotImports } from '@vuestra/components/feature-shell-container';
import {
  FilterBar,
  filterState,
  multiSelectFilter,
  valueFilter,
} from '@vuestra/components/filter-bar';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Switch } from '@vuestra/components/switch';
import { ApiError, injectQuery } from '@vuestra/core/http';
import {
  translate,
  translateObjectSignal,
  TranslocoDirective,
  TranslocoPipe,
} from '@vuestra/core/i18n';
import { TranslocoDecimalPipe } from '@vuestra/core/l10n';
import { injectParams, linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { loadTranscript } from '../model/load-transcript';
import {
  PATH_PARAM_SESSION_ID,
  QUERY_PARAM_ENTRY,
  QUERY_PARAM_FILE,
} from '../model/route-params';
import { ENTRY_FILTERS, filterEntries } from '../model/transcript-filter';
import { transcriptFiles, transcriptKind } from '../model/transcript-file';
import { SessionFiles } from '../session-details/session-files';
import { TranscriptEntries } from './transcript-entries';

/** Transcripts can need a lot of memory, so they are dropped early. */
const TRANSCRIPT_GC_TIME = 60 * 1000;

const FILTERS = 'agentSessions.transcript.filters';
/** Value of the filter for failed tools, which is a switch. */
const ON = 'true';

/**
 * A transcript of a session: the main one, or the one named in the URL, e.g.
 * of a subagent.
 */
@Component({
  selector: 'session-transcript',
  imports: [
    RouterLink,
    TranslocoDecimalPipe,
    TranslocoDirective,
    TranslocoPipe,
    ApiErrorBox,
    Button,
    EmptyState,
    FeatureShellSlotImports,
    FilterBar,
    Select,
    SkeletonDirective,
    Switch,
    SessionFiles,
    TranscriptEntries,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'agentSessions.transcript'">
      <ng-container *vxShellDescription>{{ sessionTitle() }}</ng-container>

      @if (options().length > 0) {
        <div
          *vxShellMenubar
          class="flex flex-wrap items-center gap-x-6 gap-y-2 py-2"
        >
          @if (options().length > 1 || !file()) {
            <vx-select
              bindLabel="label"
              bindValue="name"
              class="w-full max-w-96"
              [ariaLabel]="t('select')"
              [clearable]="false"
              [items]="options()"
              [placeholder]="t('select')"
              [searchable]="false"
              [value]="file()?.name ?? null"
              (valueChange)="open($event)"
            />
          }
          @if (entries(); as entries) {
            <vx-filter-bar [label]="t('filters.label')" [state]="filters">
              <label
                class="flex cursor-pointer items-center gap-2 text-sm"
                for="only-failed-tools"
              >
                <vx-switch
                  id="only-failed-tools"
                  [checked]="onlyFailed()"
                  (checkedChange)="setOnlyFailed($event)"
                />
                {{ t('filters.failed') }}
              </label>
            </vx-filter-bar>
            <span class="text-muted-foreground text-sm">
              {{
                t('count', {
                  shown: visible().length | translocoDecimal,
                  total: entries.length | translocoDecimal,
                })
              }}
            </span>
          }
        </div>
      }

      @if (failedQuery(); as query) {
        <vx-api-error-box [query]="query" />
        <button class="mt-4" variant="outline" vx-button (click)="reload()">
          {{ t('reload') }}
        </button>
      } @else if (filesQuery.isSuccess() && !file()) {
        <vx-empty-state
          icon="speaker_notes_off"
          [text]="t(noFileText())"
          [title]="t('none.title')"
        >
          <a
            slot="actions"
            variant="outline"
            vx-button
            [routerLink]="['/agent-sessions', sessionId()]"
          >
            {{ t('back') }}
          </a>
        </vx-empty-state>
        <session-files [sessionId]="sessionId()" />
      } @else if (entries()) {
        @if (visible().length > 0) {
          <transcript-entries
            [entries]="visible()"
            [linked]="filters.active()"
            [marked]="entryPosition() !== null"
            [target]="lastPosition()"
          />
        } @else if (entries()?.length && filters.active()) {
          <vx-empty-state
            icon="search_off"
            [actionText]="'filterBar.clear' | transloco"
            [title]="t('noMatches')"
            (actionClick)="filters.reset()"
          />
        } @else {
          <vx-empty-state
            icon="speaker_notes_off"
            [text]="t(entries()?.length ? 'onlyHidden' : 'emptyFile')"
            [title]="t('noEntries')"
          />
        }
      } @else {
        <p class="text-muted-foreground mb-2 text-sm" role="status">
          {{ t('loading') }}
        </p>
        <div *vxSkeleton="true; height: '320px'"></div>
      }
    </ng-container>
  `,
  host: { class: 'block' },
})
export class SessionTranscript {
  private readonly repository = inject(AgentSessionsRepository);
  private readonly service = inject(AgentSessionsApiService);

  private readonly sessionIdParam = injectParams<string>(PATH_PARAM_SESSION_ID);
  protected readonly sessionId = computed(() => this.sessionIdParam() ?? '');
  private readonly fileParam = linkedQueryParam<string | null>(
    QUERY_PARAM_FILE
  );
  protected readonly fileName = computed(() => this.fileParam() || null);

  private readonly sessionQuery = injectQuery(() =>
    this.repository.session(this.sessionId())
  );
  protected readonly sessionTitle = computed(
    () => this.sessionQuery.data()?.title
  );

  protected readonly filesQuery = injectQuery(() =>
    this.repository.files(this.sessionId())
  );
  private readonly transcripts = computed(() =>
    transcriptFiles(this.filesQuery.data()?.data ?? [])
  );
  protected readonly options = computed(() =>
    this.transcripts().map(({ name }) => ({ name, label: name }))
  );
  /** The file named in the URL, otherwise the first main transcript. */
  protected readonly file = computed(() => {
    const name = this.fileName();
    return this.transcripts().find(file =>
      name ? file.name === name : transcriptKind(file.name) === 'main'
    );
  });

  /** Why no transcript is shown, as a translation key. */
  protected readonly noFileText = computed(() => {
    if (this.fileName()) {
      return 'unknownFile';
    }
    // a main transcript would have been opened
    return this.transcripts().length > 0 ? 'none.onlySubagents' : 'none.text';
  });

  private readonly transcriptQuery = injectQuery(() => {
    const sessionId = this.sessionId();
    const file = this.file();
    return {
      queryKey: AGENT_SESSIONS_KEYS.file(sessionId, file?.id ?? ''),
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const content = await lastValueFrom(
          this.service.downloadFile(sessionId, file?.id ?? '')
        );
        return loadTranscript(content, file?.name ?? '', signal).catch(() => {
          throw new ApiError(translate('agentSessions.transcript.damaged'), 0);
        });
      },
      enabled: !!file,
      // a new upload gets a new ID
      staleTime: Infinity,
      gcTime: TRANSCRIPT_GC_TIME,
      // comparing thousands of entries would block the page
      structuralSharing: false,
    };
  });
  protected readonly entries = computed(() => this.transcriptQuery.data());

  protected readonly failedQuery = computed(() =>
    [this.filesQuery, this.transcriptQuery].find(query => query.isError())
  );

  private readonly filterLabels = translateObjectSignal('transcript.filters');
  protected readonly filters = filterState(
    {
      kind: multiSelectFilter({
        label: `${FILTERS}.kind`,
        options: () =>
          ENTRY_FILTERS.map(value => ({
            value,
            label: this.filterLabels()[value] ?? value,
          })),
        values: ENTRY_FILTERS,
      }),
      // the page shows the switch itself
      failed: valueFilter({ values: [ON] }),
    },
    { onChange: () => this.forgetPosition() }
  );
  protected readonly onlyFailed = computed(
    () => this.filters.value().failed === ON
  );

  private readonly entryParam = linkedQueryParam<string>(QUERY_PARAM_ENTRY);
  /** Position of the entry named in the URL; `null` if there is none. */
  protected readonly entryPosition = computed(() => {
    const param = this.entryParam() ?? '';
    const position = /^[1-9]\d*$/.test(param) ? Number(param) : 0;
    return this.entries()?.[position - 1] ? position : null;
  });
  /**
   * Keeps the position after the user has gone back from the entry, so that
   * the filtered view shows the same entry again. Another transcript has other
   * entries at its positions.
   */
  protected readonly lastPosition = linkedSignal<
    { position: number | null; fileId?: string },
    number | null
  >({
    source: () => ({
      position: this.entryPosition(),
      fileId: this.file()?.id,
    }),
    computation: ({ position, fileId }, previous) =>
      position ??
      (previous?.source.fileId === fileId ? (previous?.value ?? null) : null),
  });
  /** An entry named in the URL would be hidden otherwise. */
  private readonly withOther = computed(() => {
    const position = this.entryPosition();
    return !!position && this.entries()?.[position - 1].kind === 'other';
  });

  protected readonly visible = computed(() =>
    filterEntries(this.entries() ?? [], {
      kinds: this.filters.value().kind,
      failed: this.onlyFailed(),
      withOther: this.withOther(),
    })
  );

  constructor() {
    injectBreadcrumbLabel(this.sessionTitle, { parent: true });
  }

  protected open(fileName: string | null) {
    this.fileParam.set(fileName);
    this.forgetPosition();
  }

  /** The position belongs to one transcript, and other filters leave it. */
  private forgetPosition() {
    this.entryParam.set(null);
    this.lastPosition.set(null);
  }

  protected setOnlyFailed(failed: boolean) {
    this.filters.set({ failed: failed ? ON : null });
  }

  /** Loads the list as well, as a new upload replaces all files. */
  protected async reload() {
    await this.filesQuery.refetch();
    if (this.transcriptQuery.isError()) {
      await this.transcriptQuery.refetch();
    }
  }
}
