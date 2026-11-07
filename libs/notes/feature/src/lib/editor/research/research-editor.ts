import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { RichText } from '@vuestra/notes/ui';
import {
  ResearchBody,
  ResearchItem,
  ResearchItemKind,
} from '../../model/note-body-format';
import { searchTerms } from '../../model/highlight';
import { NotesActions } from '../../state/notes-actions';
import { AssetUploader } from '../asset-uploader';
import { NoteTitle } from '../header/note-title';
import { TagEditor } from '../header/tag-editor';
import { NoteEditorStore } from '../note-editor-store';
import { NoteLinkPicker, PickedNote } from '../shared/note-link-picker';
import { RESEARCH_ICONS, ResearchItemCard } from './research-item-card';
import { parseSourceInput, researchItem } from './research-items';

const KINDS: ResearchItemKind[] = ['link', 'quote', 'image', 'file', 'note'];

/**
 * Collect sources for an article, a paper or a decision (links, quotes,
 * screenshots, PDFs, related notes) and write the synthesis next to them.
 */
@Component({
  selector: 'research-editor',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    RichText,
    NoteTitle,
    TagEditor,
    NoteLinkPicker,
    ResearchItemCard,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div
        class="mx-auto w-full max-w-6xl px-6 pt-6 pb-24 md:px-10"
        (dragover)="onDragOver($event)"
        (drop)="onDrop($event)"
        (paste)="onPaste($event)"
      >
        <note-title [autofocusEmpty]="true" />
        <tag-editor class="pt-3" />
        <textarea
          class="placeholder:text-muted-foreground/70 mt-4 w-full resize-none bg-transparent text-lg outline-none"
          rows="2"
          [attr.aria-label]="t('research.question')"
          [placeholder]="t('research.question')"
          [value]="body().question"
          (change)="setQuestion($any($event.target).value)"
        ></textarea>

        <div
          class="grid grid-cols-1 gap-8 pt-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        >
          <section class="flex min-w-0 flex-col gap-3">
            <div
              class="bg-card focus-within:border-primary flex items-start gap-2 rounded-xl border border-dashed p-2"
            >
              <vx-icon class="text-muted-foreground mt-1.5 ml-1" size="s"
                >add_link</vx-icon
              >
              <textarea
                class="placeholder:text-muted-foreground/70 min-h-9 grow resize-none bg-transparent py-1.5 text-sm outline-none"
                rows="1"
                [attr.aria-label]="t('research.add')"
                [placeholder]="t('research.add')"
                [value]="draft()"
                (input)="draft.set($any($event.target).value)"
                (keydown.enter)="onAddEnter($any($event))"
              ></textarea>
              <button
                size="sm"
                variant="none"
                vxButton
                [disabled]="!draft().trim()"
                (click)="addDraft()"
              >
                {{ t('research.add-button') }}
              </button>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                size="sm"
                variant="outline"
                vxButton
                (click)="fileInput.click()"
              >
                <vx-icon size="s">upload_file</vx-icon>
                {{ t('research.add-files') }}
              </button>
              <button
                size="sm"
                variant="outline"
                vxButton
                (click)="picking.set(true)"
              >
                <vx-icon size="s">sticky_note_2</vx-icon>
                {{ t('research.add-note') }}
              </button>
              <span class="grow"></span>
              @for (kind of kinds; track kind) {
                <button
                  class="flex items-center gap-1 rounded-full border px-2 py-0.5"
                  type="button"
                  [class.bg-secondary]="filter() === kind"
                  [class.text-secondary-foreground]="filter() === kind"
                  (click)="filter.set(filter() === kind ? null : kind)"
                >
                  <vx-icon size="xs">{{ icons[kind] }}</vx-icon>
                  {{ counts()[kind] || 0 }}
                </button>
              }
              <input
                class="bg-background w-36 rounded-md border px-2 py-1"
                type="search"
                [attr.aria-label]="t('research.filter')"
                [placeholder]="t('research.filter')"
                (input)="query.set($any($event.target).value)"
              />
            </div>
            @if (picking()) {
              <note-link-picker
                [excludeId]="store.id()"
                (cancelled)="picking.set(false)"
                (picked)="addNote($event)"
              />
            }
            @for (item of visibleItems(); track item.id) {
              <research-item-card
                [item]="item"
                (changed)="update(item.id, $event)"
                (move)="move(item.id, $event)"
                (removed)="remove(item.id)"
              />
            } @empty {
              <p
                class="text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm"
              >
                {{
                  t(
                    body().items.length ? 'research.no-match' : 'research.empty'
                  )
                }}
              </p>
            }
          </section>

          <section class="min-w-0">
            <h2
              class="text-muted-foreground pb-2 text-xs font-medium tracking-wide uppercase"
            >
              {{ t('research.synthesis') }}
            </h2>
            <div class="xl:sticky xl:top-4">
              <rich-text
                [html]="store.content()"
                [placeholder]="t('research.synthesis-placeholder')"
                (htmlChange)="store.setContent($event, 'synthesis')"
                (openNote)="openNote($event)"
              />
            </div>
          </section>
        </div>
      </div>
      <input
        #fileInput
        class="hidden"
        multiple
        type="file"
        (change)="onFileInput($any($event.target))"
      />
    </ng-container>
  `,
})
export class ResearchEditor {
  protected readonly store = inject(NoteEditorStore);
  private readonly uploader = inject(AssetUploader);
  private readonly actions = inject(NotesActions);
  private readonly router = inject(Router);

  protected readonly kinds = KINDS;
  protected readonly icons = RESEARCH_ICONS;
  protected readonly draft = signal('');
  protected readonly filter = signal<ResearchItemKind | null>(null);
  protected readonly query = signal('');
  protected readonly picking = signal(false);

  protected readonly body = computed(() => this.store.body() as ResearchBody);
  protected readonly counts = computed(() => {
    const counts: Partial<Record<ResearchItemKind, number>> = {};
    for (const item of this.body().items) {
      counts[item.kind] = (counts[item.kind] ?? 0) + 1;
    }
    return counts;
  });
  protected readonly visibleItems = computed(() => {
    const filter = this.filter();
    const terms = searchTerms(this.query());
    return this.body().items.filter(item => {
      if (filter && item.kind !== filter) {
        return false;
      }
      const haystack = [
        item.title,
        item.url,
        item.text,
        item.comment,
        item.citation,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  });

  protected setQuestion(question: string) {
    this.store.setBody({ ...this.body(), question });
  }

  protected onAddEnter(event: KeyboardEvent) {
    if (!event.shiftKey) {
      event.preventDefault();
      this.addDraft();
    }
  }

  protected addDraft() {
    const item = parseSourceInput(this.draft());
    if (item) {
      this.add(item);
      this.draft.set('');
    }
  }

  protected addNote(picked: PickedNote) {
    this.picking.set(false);
    this.add(
      researchItem('note', { title: picked.title, noteLink: picked.id })
    );
  }

  protected update(id: string, change: Partial<ResearchItem>) {
    const body = this.body();
    this.store.setBody(
      {
        ...body,
        items: body.items.map(item =>
          item.id === id ? { ...item, ...change } : item
        ),
      },
      { group: `item:${id}` }
    );
  }

  protected move(id: string, direction: number) {
    const items = this.body().items.slice();
    const index = items.findIndex(item => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= items.length) {
      return;
    }
    [items[index], items[target]] = [items[target], items[index]];
    this.store.setBody({ ...this.body(), items });
  }

  protected remove(id: string) {
    const body = this.body();
    this.store.setBody({
      ...body,
      items: body.items.filter(item => item.id !== id),
    });
  }

  protected openNote(id: string) {
    this.router.navigate(['/notes/n', id]);
  }

  protected onFileInput(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.addFiles(files);
  }

  protected onDragOver(event: DragEvent) {
    if (event.dataTransfer?.types.includes('Files')) {
      event.preventDefault();
    }
  }

  protected onDrop(event: DragEvent) {
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length && !event.defaultPrevented) {
      event.preventDefault();
      this.addFiles(files);
    }
  }

  /** Pasted screenshots become sources (text is handled by the fields). */
  protected onPaste(event: ClipboardEvent) {
    if ((event.target as HTMLElement).closest('.ql-editor')) {
      return;
    }
    const files = Array.from(event.clipboardData?.files ?? []).filter(f =>
      f.type.startsWith('image/')
    );
    if (files.length) {
      event.preventDefault();
      this.addFiles(files);
    }
  }

  /** Images become screenshots, PDFs their own annotatable PDF notes. */
  private async addFiles(files: File[]) {
    for (const file of files) {
      if (file.type === 'application/pdf') {
        const note = await this.actions.importPdf(file, { stay: true });
        this.add(
          researchItem('file', {
            title: file.name.replace(/\.pdf$/i, ''),
            fileName: file.name,
            mimeType: file.type,
            noteLink: note.id,
          })
        );
        continue;
      }
      const asset = await this.uploader.upload(
        file,
        file.name || 'screenshot.png'
      );
      if (!asset) {
        continue;
      }
      const image = file.type.startsWith('image/');
      this.add(
        researchItem(image ? 'image' : 'file', {
          title: image ? '' : file.name,
          assetId: asset.id,
          fileName: file.name,
          mimeType: file.type,
        })
      );
    }
  }

  private add(item: ResearchItem) {
    const body = this.body();
    this.store.setBody({ ...body, items: [item, ...body.items] });
  }
}
