import { inject, Service } from '@angular/core';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { NoteDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { canvasToSvg } from '@vuestra/pro/canvas';
import { exportAnnotatedPdf } from '@vuestra/pro/pdf-annotator';
import { NoteBody } from '../model/note-body-format';
import { displayName } from '../model/display-name';
import {
  bodyOf,
  canvasDocument,
  htmlToText,
  plainText,
} from '../model/note-body';
import { htmlToMarkdown } from './html-convert';
import { htmlDocument, renderNoteHtml } from './note-render';

export type ExportFormat =
  | 'md'
  | 'html'
  | 'print'
  | 'txt'
  | 'json'
  | 'svg'
  | 'png'
  | 'pdf-annotated'
  | 'pdf-original';

export const EXPORT_FORMATS: Record<string, ExportFormat[]> = {
  PAGE: ['md', 'html', 'print', 'txt', 'json'],
  RESEARCH: ['md', 'html', 'print', 'txt', 'json'],
  CANVAS: ['png', 'svg', 'print', 'json'],
  PDF: ['pdf-annotated', 'pdf-original', 'md', 'json'],
};

/** Portable single-note file, including its files. */
export interface NoteArchive {
  format: 'vuestra-notes';
  version: 1;
  note: Pick<
    NoteDto,
    'name' | 'type' | 'content' | 'body' | 'tags' | 'created' | 'updated'
  >;
  assets: Record<string, { mimeType: string; data: string }>;
}

/** All asset IDs referenced by a body. */
export function assetIds(body: NoteBody | null): string[] {
  switch (body?.kind) {
    case 'page':
      return body.blocks.flatMap(b => ('assetId' in b ? [b.assetId] : []));
    case 'canvas':
      return body.items.flatMap(i => (i.type === 'image' ? [i.assetId] : []));
    case 'research':
      return body.items.flatMap(i => (i.assetId ? [i.assetId] : []));
    case 'pdf':
      return [body.assetId];
    default:
      return [];
  }
}

function fileName(note: NoteDto, extension: string): string {
  const base = (displayName(note.name) || 'note')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .slice(0, 80);
  return `${base}.${extension}`;
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Exports notes to files. Everything runs locally in the browser. */
@Service({ autoProvided: false })
export class NoteExporter {
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly queryClient = inject(QueryClient);
  private readonly toast = inject(ToastService);

  async export(note: NoteDto, format: ExportFormat) {
    try {
      await this.run(note, format);
    } catch {
      this.toast.error({ message: 'notesApp.export.failed' });
    }
  }

  /** Text-only backup of all notes and notebooks as one JSON file. */
  async exportAll() {
    const [summaries, notebooks] = await Promise.all([
      this.queryClient.fetchQuery(this.repository.summaries({ $top: 5000 })),
      this.queryClient.fetchQuery(this.repository.notebooks()),
    ]);
    const notes: NoteDto[] = [];
    const queue = [...summaries.data];
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        notes.push(
          await this.queryClient.fetchQuery(this.repository.note(next.id))
        );
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    const backup = {
      format: 'vuestra-notes-backup',
      version: 1,
      exported: new Date().toISOString(),
      notebooks: notebooks.data,
      notes,
    };
    download(
      new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
      `notes-backup-${new Date().toISOString().slice(0, 10)}.json`
    );
  }

  private async run(note: NoteDto, format: ExportFormat) {
    const body = bodyOf(note);
    switch (format) {
      case 'md': {
        const html = await this.html(note, body, false);
        download(
          new Blob([htmlToMarkdown(html)], { type: 'text/markdown' }),
          fileName(note, 'md')
        );
        break;
      }
      case 'html': {
        const html = htmlDocument(
          displayName(note.name),
          await this.html(note, body, true)
        );
        download(
          new Blob([html], { type: 'text/html' }),
          fileName(note, 'html')
        );
        break;
      }
      case 'print':
        this.print(
          htmlDocument(
            displayName(note.name),
            await this.html(note, body, true)
          )
        );
        break;
      case 'txt': {
        const text = `${displayName(note.name)}\n\n${plainText(note.content ?? '', body) || htmlToText(note.content ?? '')}`;
        download(
          new Blob([text], { type: 'text/plain' }),
          fileName(note, 'txt')
        );
        break;
      }
      case 'json':
        download(
          new Blob([JSON.stringify(await this.archive(note, body), null, 2)], {
            type: 'application/json',
          }),
          fileName(note, 'json')
        );
        break;
      case 'svg':
      case 'png': {
        if (body?.kind !== 'canvas') {
          return;
        }
        const svg = await this.canvasSvg(body);
        const blob =
          format === 'svg'
            ? new Blob([svg], { type: 'image/svg+xml' })
            : await svgToPng(svg);
        download(blob, fileName(note, format));
        break;
      }
      case 'pdf-annotated':
      case 'pdf-original': {
        if (body?.kind !== 'pdf') {
          return;
        }
        const bytes = await this.repository.assetBytes(body.assetId);
        const output =
          format === 'pdf-annotated'
            ? await exportAnnotatedPdf(bytes, body.pages)
            : bytes;
        download(
          new Blob([output as BlobPart], { type: 'application/pdf' }),
          body.fileName.replace(/\.pdf$/i, '') +
            (format === 'pdf-annotated' ? ' (annotated).pdf' : '.pdf')
        );
        break;
      }
    }
  }

  private async html(
    note: NoteDto,
    body: ReturnType<typeof bodyOf>,
    embed: boolean
  ) {
    const titles = await this.titles();
    const svg =
      body?.kind === 'canvas' ? await this.canvasSvg(body) : undefined;
    return renderNoteHtml(
      note,
      body,
      id =>
        embed || body?.kind !== 'canvas'
          ? this.dataUrl(id)
          : Promise.resolve(null),
      titles,
      svg
    );
  }

  private canvasSvg(body: Extract<NoteBody, { kind: 'canvas' }>) {
    return canvasToSvg(canvasDocument(body), {
      resolveAsset: id => this.dataUrl(id).then(url => url ?? ''),
    });
  }

  private async archive(
    note: NoteDto,
    body: NoteBody | null
  ): Promise<NoteArchive> {
    const assets: NoteArchive['assets'] = {};
    for (const id of assetIds(body)) {
      const url = await this.dataUrl(id);
      if (url) {
        const [meta, data] = url.split(',');
        assets[id] = { mimeType: meta.replace(/^data:|;base64$/g, ''), data };
      }
    }
    const { name, type, content, tags, created, updated } = note;
    return {
      format: 'vuestra-notes',
      version: 1,
      note: {
        name,
        type,
        content,
        body: note.body ?? null,
        tags,
        created,
        updated,
      },
      assets,
    };
  }

  private async dataUrl(assetId: string): Promise<string | null> {
    try {
      const url = await this.queryClient.fetchQuery(
        this.repository.assetUrl(assetId)
      );
      return blobToDataUrl(await (await fetch(url)).blob());
    } catch {
      return null;
    }
  }

  private async titles() {
    const summaries = await this.queryClient.fetchQuery(
      this.repository.summaries({})
    );
    const byId = new Map(summaries.data.map(n => [n.id, displayName(n.name)]));
    return (id: string) => byId.get(id) ?? '';
  }

  /** Prints via a hidden frame, so "Save as PDF" of the browser can be used. */
  private print(html: string) {
    const frame = document.createElement('iframe');
    frame.style.cssText =
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.append(frame);
    const doc = frame.contentDocument;
    if (!doc || !frame.contentWindow) {
      frame.remove();
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
    const images = Array.from(doc.images).filter(img => !img.complete);
    Promise.all(
      images.map(
        img => new Promise(resolve => (img.onload = img.onerror = resolve))
      )
    ).then(() => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      setTimeout(() => frame.remove(), 60_000);
    });
  }
}

async function svgToPng(svg: string): Promise<Blob> {
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    const scale = Math.min(2, 8000 / Math.max(image.width, image.height, 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        blob => (blob ? resolve(blob) : reject(new Error('PNG export failed'))),
        'image/png'
      )
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
