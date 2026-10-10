import {
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { Tooltip } from '@eam-js/components/tooltip';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PdfPageAnnotations } from '@eam-js/components/pdf-annotator';
import { InkPreferences, InkTool, InkToolbar } from '@eam-js/components/ink';
import { PdfAnnotator } from '@eam-js/components/pdf-annotator';
import { RichText } from '@eam-js/notes/ui';
import { PdfBody } from '../../model/note-body-format';
import { escapeHtml } from '../../model/capture';
import { emptyPdf } from '../../model/note-body';
import { AssetUploader } from '../asset-uploader';
import { NoteEditorStore } from '../note-editor-store';
import { PDF_NOTE_EDITOR_TEMPLATE } from './pdf-note-editor.template';

const TOOLS: InkTool[] = ['select', 'pen', 'highlighter', 'eraser', 'text'];
type PanelTab = 'notes' | 'annotations' | 'bookmarks' | 'find';

interface AnnotationEntry {
  id: string;
  page: number;
  color: string;
  text: string;
  comment: string;
}

/**
 * Reading and annotating a PDF: write, draw and highlight on the pages, with
 * notes, quotes and bookmarks alongside.
 */
@Component({
  selector: 'pdf-note-editor',
  imports: [
    TranslocoDirective,
    Button,
    FileUpload,
    Icon,
    Tooltip,
    InkToolbar,
    PdfAnnotator,
    RichText,
  ],
  template: PDF_NOTE_EDITOR_TEMPLATE,
  host: {
    class: 'flex overflow-hidden',
  },
})
export class PdfNoteEditor {
  protected readonly store = inject(NoteEditorStore);
  private readonly uploader = inject(AssetUploader);
  private readonly router = inject(Router);
  private readonly preferences = inject(InkPreferences);
  private readonly annotator = viewChild<PdfAnnotator>('annotator');

  protected readonly tools = TOOLS;
  protected readonly panelTabs: PanelTab[] = [
    'notes',
    'annotations',
    'bookmarks',
    'find',
  ];
  protected readonly tool = signal<InkTool>('select');
  protected readonly panelOpen = signal(window.innerWidth > 1000);
  protected readonly panelTab = signal<PanelTab>('notes');
  protected readonly showThumbnails = signal(window.innerWidth > 1200);
  protected readonly page = signal(1);
  protected readonly source = signal<Uint8Array | null>(null);
  protected readonly matches = signal<{ page: number; count: number }[]>([]);
  protected readonly highlightColor = computed(
    () => this.preferences.highlighter().color
  );

  protected readonly body = computed(() => this.store.body() as PdfBody | null);
  private readonly assetId = computed(() => this.body()?.assetId ?? null);

  protected readonly bookmarked = computed(() =>
    (this.body()?.bookmarks ?? []).some(b => b.page === this.page())
  );

  protected readonly annotationList = computed<AnnotationEntry[]>(() => {
    const pages = this.body()?.pages ?? {};
    return Object.entries(pages)
      .sort(([a], [b]) => Number(a) - Number(b))
      .flatMap(([page, annotations]) => [
        ...annotations.highlights.map(h => ({
          id: h.id,
          page: Number(page),
          color: h.color,
          text: h.text,
          comment: h.comment,
        })),
        ...annotations.texts.map(n => ({
          id: n.id,
          page: Number(page),
          color: n.color,
          text: n.text,
          comment: '',
        })),
      ]);
  });

  constructor() {
    effect(() => {
      const assetId = this.assetId();
      untracked(() => this.loadSource(assetId));
    });
    // persist the reading position (not undoable)
    effect(() => {
      const page = this.page();
      const body = untracked(this.body);
      if (body && page !== body.lastPage && page > 1) {
        untracked(() => this.store.replaceBody({ ...body, lastPage: page }));
      }
    });
  }

  protected onAnnotations(pages: Record<number, PdfPageAnnotations>) {
    const body = this.body();
    if (body) {
      this.store.setBody({ ...body, pages });
    }
  }

  protected onLoaded(pageCount: number) {
    const body = this.body();
    if (body && body.pageCount !== pageCount) {
      this.store.replaceBody({ ...body, pageCount });
    }
    setTimeout(() => {
      const annotator = this.annotator();
      if (!annotator) {
        return;
      }
      // fit narrow layouts (side panels open), but don't blow pages up
      annotator.fitWidth();
      if (annotator.zoom() > 1) {
        annotator.setZoom(1);
      }
      if (body && body.lastPage > 1) {
        annotator.goToPage(body.lastPage);
      }
    });
  }

  /** Makes the PDF's text searchable; only re-sent when it changed. */
  protected onText(pages: string[]) {
    const text = pages.join('\n');
    const body = this.body();
    const known = body?.indexedLength === text.length;
    this.store.setExtraText(text, !known);
    if (body && !known) {
      this.store.replaceBody({ ...body, indexedLength: text.length });
    }
  }

  protected onQuote({ page, text }: { page: number; text: string }) {
    const quote =
      `<blockquote>${escapeHtml(text)}</blockquote>` +
      `<p><em>— ${escapeHtml(this.body()?.fileName ?? '')}, p. ${page}</em></p><p><br></p>`;
    const content = this.store.content();
    this.store.setContent(content + quote, `quote:${Date.now()}`);
    this.panelOpen.set(true);
    this.panelTab.set('notes');
  }

  protected toggleBookmark() {
    const body = this.body();
    if (!body) {
      return;
    }
    const page = this.page();
    const bookmarks = this.bookmarked()
      ? body.bookmarks.filter(b => b.page !== page)
      : [...body.bookmarks, { page, label: `${page}` }].sort(
          (a, b) => a.page - b.page
        );
    this.store.setBody({ ...body, bookmarks });
  }

  protected renameBookmark(page: number, label: string) {
    const body = this.body();
    if (body) {
      this.store.setBody({
        ...body,
        bookmarks: body.bookmarks.map(b =>
          b.page === page ? { ...b, label } : b
        ),
      });
    }
  }

  protected find(query: string) {
    this.matches.set(
      query.trim() ? (this.annotator()?.find(query.trim()) ?? []) : []
    );
  }

  protected goTo(page: number) {
    this.annotator()?.goToPage(page);
  }

  protected openNote(id: string) {
    this.router.navigate(['/notes/n', id]);
  }

  /** For PDF notes whose file is missing (e.g. an interrupted import). */
  protected async attach(files: File[]) {
    const file = files.find(f => f.type === 'application/pdf');
    if (!file) {
      return;
    }
    const asset = await this.uploader.upload(file, file.name);
    if (asset) {
      this.store.setBody(emptyPdf(asset.id, file.name));
    }
  }

  private async loadSource(assetId: string | null) {
    this.source.set(null);
    if (assetId) {
      this.source.set(await this.uploader.bytes(assetId));
    }
  }
}
