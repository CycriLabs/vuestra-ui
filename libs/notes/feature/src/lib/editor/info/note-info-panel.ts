import { Component, computed, inject, output, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { NoteRow } from '../../list/note-row';
import { htmlToText } from '../../model/note-body';
import { typeKey } from '../../model/note-meta';
import { injectNotebooks } from '../../state/inject-notebooks';
import { NoteEditorStore } from '../note-editor-store';
import { injectCurrentNote } from '../shared/inject-current-note';
import { injectNoteLookup } from '../shared/inject-note-titles';
import { VersionHistory } from './version-history';

type Tab = 'links' | 'history' | 'details';

/** Side panel with links, version history and details of the open note. */
@Component({
  selector: 'note-info-panel',
  imports: [
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    Icon,
    NoteRow,
    VersionHistory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div class="flex items-center gap-1 border-b px-2 py-1.5">
        @for (option of tabs; track option) {
          <button
            class="rounded-md px-2.5 py-1 text-sm"
            type="button"
            [attr.aria-pressed]="tab() === option"
            [class.bg-muted]="tab() === option"
            [class.font-medium]="tab() === option"
            (click)="tab.set(option)"
          >
            {{ t('info.' + option) }}
          </button>
        }
        <span class="grow"></span>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('info.close')"
          (click)="closed.emit()"
        >
          <vx-icon size="s">close</vx-icon>
        </button>
      </div>

      <div class="min-h-0 grow overflow-y-auto p-2">
        @switch (tab()) {
          @case ('links') {
            <h3
              class="text-muted-foreground px-3 pt-2 pb-1 text-xs font-medium uppercase"
            >
              {{ t('info.backlinks', { count: backlinks().length }) }}
            </h3>
            @for (note of backlinks(); track note.id) {
              <note-row
                [compact]="true"
                [note]="note"
                [notebooks]="notebooks.byId()"
              />
            } @empty {
              <p class="text-muted-foreground px-3 py-2 text-sm">
                {{ t('info.no-backlinks') }}
              </p>
            }
            <h3
              class="text-muted-foreground px-3 pt-4 pb-1 text-xs font-medium uppercase"
            >
              {{ t('info.outgoing', { count: outgoing().length }) }}
            </h3>
            @for (note of outgoing(); track note.id) {
              <note-row
                [compact]="true"
                [note]="note"
                [notebooks]="notebooks.byId()"
              />
            } @empty {
              <p class="text-muted-foreground px-3 py-2 text-sm">
                {{ t('info.no-outgoing') }}
              </p>
            }
          }
          @case ('history') {
            <version-history />
          }
          @case ('details') {
            @if (note(); as note) {
              <dl
                class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 px-3 py-2 text-sm"
              >
                <dt class="text-muted-foreground">{{ t('info.type') }}</dt>
                <dd>{{ t(typeKey()) }}</dd>
                <dt class="text-muted-foreground">{{ t('info.created') }}</dt>
                <dd><vx-date-time [date]="note.created" /></dd>
                <dt class="text-muted-foreground">{{ t('info.updated') }}</dt>
                <dd><vx-date-time [date]="note.updated" /></dd>
                <dt class="text-muted-foreground">{{ t('info.words') }}</dt>
                <dd>{{ words() }}</dd>
                @if (note.expiresAt) {
                  <dt class="text-muted-foreground">{{ t('info.expires') }}</dt>
                  <dd><vx-date-time [date]="note.expiresAt" /></dd>
                }
              </dl>
            }
          }
        }
      </div>
    </ng-container>
  `,
  host: { class: 'bg-background flex flex-col' },
})
export class NoteInfoPanel {
  readonly closed = output<void>();

  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly store = inject(NoteEditorStore);
  protected readonly note = injectCurrentNote();
  protected readonly notebooks = injectNotebooks();
  private readonly lookup = injectNoteLookup();

  protected readonly tabs: Tab[] = ['links', 'history', 'details'];
  protected readonly tab = signal<Tab>('links');

  private readonly backlinksQuery = injectQuery(() => ({
    ...this.repository.backlinks(this.store.id() ?? ''),
    enabled: !!this.store.id(),
  }));
  protected readonly backlinks = computed(
    () => this.backlinksQuery.data()?.data ?? []
  );
  protected readonly outgoing = computed(() =>
    (this.note()?.linkedNoteIds ?? [])
      .map(id => this.lookup.byId().get(id))
      .filter(note => !!note)
  );
  protected readonly typeKey = computed(() => typeKey(this.note()?.type));
  protected readonly words = computed(() => {
    const text = htmlToText(this.store.content());
    return text ? text.split(/\s+/).length : 0;
  });
}
