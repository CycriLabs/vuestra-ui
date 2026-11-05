import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteDto, NoteVersionSummaryDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { bodyOf, htmlToText, plainText } from '../../model/note-body';
import { NoteEditorStore } from '../note-editor-store';

const PREVIEW_LENGTH = 1200;

/**
 * Versions of the open note: automatic snapshots taken while editing plus
 * named versions. Any version can be previewed and restored; restoring keeps
 * the current state as a version too.
 */
@Component({
  selector: 'version-history',
  imports: [
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    Icon,
    LoadingButtonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.history'">
      <form class="flex gap-2 px-1 pb-3" (submit)="save($event)">
        <input
          class="bg-background min-w-0 grow rounded-md border px-2 py-1 text-sm"
          name="label"
          [attr.aria-label]="t('label')"
          [placeholder]="t('label')"
          [value]="label()"
          (input)="label.set($any($event.target).value)"
        />
        <button size="sm" type="submit" vxButton [loading]="saving()">
          {{ t('save') }}
        </button>
      </form>

      @for (version of versions(); track version.id) {
        <div
          class="hover:bg-muted flex cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2"
          role="button"
          tabindex="0"
          [class.bg-muted]="selected() === version.id"
          (click)="toggle(version)"
          (keydown.enter)="toggle(version)"
        >
          <span class="flex items-center gap-2 text-sm">
            <vx-icon class="text-muted-foreground" size="s">{{
              version.kind === 'MANUAL' ? 'bookmark' : 'history'
            }}</vx-icon>
            <span class="grow truncate font-medium">
              {{
                version.label ||
                  t(version.kind === 'MANUAL' ? 'manual' : 'auto')
              }}
            </span>
          </span>
          <vx-date-time
            class="text-muted-foreground pl-7 text-xs"
            [date]="version.created"
          />
        </div>

        @if (selected() === version.id) {
          <div class="mx-1 mb-2 flex flex-col gap-2 rounded-lg border p-3">
            @if (preview.data(); as data) {
              <span class="font-medium">{{ data.name || '—' }}</span>
              <p
                class="text-muted-foreground max-h-64 overflow-y-auto text-sm whitespace-pre-wrap"
              >
                {{ previewText() || t('empty') }}
              </p>
              <button
                size="sm"
                variant="outline"
                vxButton
                (click)="restore(version)"
              >
                <vx-icon size="s">restore</vx-icon>
                {{ t('restore') }}
              </button>
            } @else {
              <span class="text-muted-foreground text-sm">…</span>
            }
          </div>
        }
      } @empty {
        <p class="text-muted-foreground px-3 py-2 text-sm">{{ t('none') }}</p>
      }
      <p class="text-muted-foreground px-3 pt-3 text-xs">{{ t('hint') }}</p>
    </ng-container>
  `,
})
export class VersionHistory {
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly store = inject(NoteEditorStore);
  private readonly confirmation = inject(ConfirmationService);

  protected readonly label = signal('');
  protected readonly saving = signal(false);
  protected readonly selected = signal<string | null>(null);

  private readonly versionsQuery = injectQuery(() => ({
    ...this.repository.versions(this.store.id() ?? ''),
    enabled: !!this.store.id(),
  }));
  protected readonly versions = computed(
    () => this.versionsQuery.data()?.data ?? []
  );

  protected readonly preview = injectQuery(() => ({
    ...this.repository.version(this.store.id() ?? '', this.selected() ?? ''),
    enabled: !!this.store.id() && !!this.selected(),
  }));
  protected readonly previewText = computed(() => {
    const version = this.preview.data();
    if (!version) {
      return '';
    }
    const note = {
      ...this.store.note(),
      ...version,
      type: this.store.note()?.type,
    } as NoteDto;
    const text =
      plainText(version.content ?? '', bodyOf(note)) ||
      htmlToText(version.content ?? '');
    return text.length > PREVIEW_LENGTH
      ? `${text.slice(0, PREVIEW_LENGTH)}…`
      : text;
  });

  private readonly restoreMutation = injectMutation(() =>
    this.repository.restoreVersion()
  );

  protected async save(event: Event) {
    event.preventDefault();
    this.saving.set(true);
    try {
      await this.store.saveVersion(this.label().trim() || null);
      this.label.set('');
    } finally {
      this.saving.set(false);
    }
  }

  protected toggle(version: NoteVersionSummaryDto) {
    this.selected.set(this.selected() === version.id ? null : version.id);
  }

  protected restore(version: NoteVersionSummaryDto) {
    this.confirmation
      .open({
        title: 'notesApp.history.restore',
        message: 'notesApp.history.restore-message',
      })
      .pipe(truthy())
      .subscribe(async () => {
        const id = this.store.id();
        if (!id) {
          return;
        }
        await this.store.flush();
        const note = await this.restoreMutation.mutateAsync({
          id,
          versionId: version.id,
        });
        this.store.load(note, bodyOf(note));
        this.selected.set(null);
      });
  }
}
