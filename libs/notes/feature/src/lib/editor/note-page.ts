import {
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { bodyOf, noteType } from '../model/note-body';
import { AssetUploader } from './asset-uploader';
import { CanvasNoteEditor } from './canvas/canvas-note-editor';
import { NoteBanner } from './header/note-banner';
import { NoteHeader } from './header/note-header';
import { NoteInfoPanel } from './info/note-info-panel';
import { NoteEditorStore } from './note-editor-store';
import { PageEditor } from './page/page-editor';
import { PdfNoteEditor } from './pdf/pdf-note-editor';
import { ResearchEditor } from './research/research-editor';

/**
 * Hosts the editor of the note in the URL. The editor itself depends on the
 * note type; heavy editors (PDF, canvas) are loaded on demand.
 */
@Component({
  selector: 'note-page',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    SkeletonDirective,
    NoteBanner,
    NoteHeader,
    NoteInfoPanel,
    PageEditor,
    ResearchEditor,
    CanvasNoteEditor,
    PdfNoteEditor,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (noteQuery.isError()) {
        <div class="p-8">
          <vx-api-error-box [query]="noteQuery" />
        </div>
      } @else if (!ready()) {
        <div class="mx-auto w-full max-w-3xl p-10">
          <div *vxSkeleton="true; height: '44px'; className: 'mb-6'"></div>
          <div *vxSkeleton="true; repeat: 6; type: 'text'; width: 'rand'"></div>
        </div>
      } @else {
        <note-header
          [fullBleed]="fullBleed()"
          [infoOpen]="infoOpen()"
          (toggleInfo)="infoOpen.set(!infoOpen())"
        />
        <note-banner />
        <div class="flex min-h-0 grow">
          <div
            class="bg-background relative min-w-0 grow"
            [class.overflow-y-auto]="!fullBleed()"
          >
            @switch (type()) {
              @case ('CANVAS') {
                @defer {
                  <canvas-note-editor class="absolute inset-0" />
                } @placeholder {
                  <div class="bg-muted absolute inset-0"></div>
                }
              }
              @case ('PDF') {
                @defer {
                  <pdf-note-editor class="absolute inset-0" />
                } @placeholder {
                  <div class="bg-muted absolute inset-0"></div>
                }
              }
              @case ('RESEARCH') {
                <research-editor />
              }
              @default {
                <page-editor />
              }
            }
          </div>
          @if (infoOpen()) {
            <note-info-panel
              class="w-80 shrink-0 border-l max-[1100px]:absolute max-[1100px]:inset-y-0 max-[1100px]:right-0 max-[1100px]:z-20 max-[1100px]:shadow-xl"
              (closed)="infoOpen.set(false)"
            />
          }
        </div>
      }
    </ng-container>
  `,
  providers: [NoteEditorStore, AssetUploader],
  host: {
    class: 'absolute inset-0 flex flex-col',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class NotePage {
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(NotesWorkspaceRepository);
  protected readonly store = inject(NoteEditorStore);

  private readonly id = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  private readonly noteId = computed(() => this.id().get('id') ?? '');

  protected readonly noteQuery = injectQuery(() =>
    this.repository.note(this.noteId())
  );
  private readonly visitMutation = injectMutation(() =>
    this.repository.visit()
  );

  protected readonly infoOpen = signal(loadInfoOpen());
  protected readonly ready = computed(() => this.store.id() === this.noteId());
  protected readonly type = computed(() => {
    const note = this.store.note();
    return note ? noteType(note) : 'PAGE';
  });
  /** Canvas and PDF notes fill the screen instead of scrolling a page. */
  protected readonly fullBleed = computed(
    () => this.type() === 'CANVAS' || this.type() === 'PDF'
  );

  constructor() {
    // load each note into the store once; later server updates (autosave
    // responses) must not overwrite what's being typed
    effect(() => {
      const note = this.noteQuery.data();
      if (!note || note.id !== this.noteId()) {
        return;
      }
      untracked(() => {
        if (this.store.id() === note.id) {
          return;
        }
        this.store.load(note, bodyOf(note));
        this.visitMutation.mutate(note.id);
      });
    });
    effect(() => {
      try {
        localStorage.setItem(
          'vuestra-notes.info-open',
          String(this.infoOpen())
        );
      } catch {
        // optional
      }
    });
  }

  protected onKeydown(event: KeyboardEvent) {
    // picking a datalist suggestion fires a keydown without a key
    if (!event.key) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    if (mod && key === 's') {
      event.preventDefault();
      this.store.saveVersion();
      return;
    }
    if (mod && key === 'i') {
      if (!isTypingInForm(event)) {
        event.preventDefault();
        this.infoOpen.update(open => !open);
      }
      return;
    }
    if (mod && key === 'z' && !isTypingInForm(event)) {
      event.preventDefault();
      if (event.shiftKey) {
        this.store.redo();
      } else {
        this.store.undo();
      }
    }
    if (mod && key === 'y' && !isTypingInForm(event)) {
      event.preventDefault();
      this.store.redo();
    }
  }
}

function loadInfoOpen(): boolean {
  try {
    return localStorage.getItem('vuestra-notes.info-open') === 'true';
  } catch {
    return false;
  }
}
