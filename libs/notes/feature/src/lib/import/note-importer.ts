import { inject, Service } from '@angular/core';
import { injectMutation } from '@vuestra/core/http';
import { NotebookDto, NoteDto, NoteType } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { textToHtml } from '../model/capture';
import { bodyOf, emptyPage, pageContent, plainText } from '../model/note-body';
import { markdownToHtml } from '../export/html-convert';
import { NoteArchive } from '../export/note-exporter';
import { NotesActions } from '../state/notes-actions';

export interface ImportResult {
  created: number;
  failed: string[];
}

function baseName(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

function base64ToBlob(data: string, mimeType: string): Blob {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Creates notes from files: Markdown/text/HTML become pages, PDFs become PDF
 * notes, and JSON files exported from this app are restored.
 */
@Service({ autoProvided: false })
export class NoteImporter {
  private readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly upload = injectMutation(() => this.repository.uploadAsset());
  private readonly createNotebook = injectMutation(() =>
    this.repository.createNotebook()
  );

  async import(
    files: File[],
    notebookId: string | null
  ): Promise<ImportResult> {
    const result: ImportResult = { created: 0, failed: [] };
    for (const file of files) {
      try {
        result.created += await this.importFile(file, notebookId);
      } catch {
        result.failed.push(file.name);
      }
    }
    return result;
  }

  private async importFile(
    file: File,
    notebookId: string | null
  ): Promise<number> {
    const name = file.name.toLowerCase();
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
      await this.actions.importPdf(file, { notebookId, stay: true });
      return 1;
    }
    if (name.endsWith('.json')) {
      return this.importJson(JSON.parse(await file.text()), notebookId);
    }
    const text = await file.text();
    let html: string;
    if (name.endsWith('.md') || name.endsWith('.markdown')) {
      html = markdownToHtml(text);
    } else if (name.endsWith('.html') || name.endsWith('.htm')) {
      const doc = new DOMParser().parseFromString(text, 'text/html');
      doc.querySelectorAll('script, style').forEach(el => el.remove());
      html = doc.body.innerHTML;
    } else if (file.type.startsWith('text/') || name.endsWith('.txt')) {
      html = textToHtml(text);
    } else {
      throw new Error(`Unsupported file ${file.name}`);
    }
    await this.actions.create('PAGE', {
      name: baseName(file.name),
      content: html,
      notebookId,
      stay: true,
    });
    return 1;
  }

  private async importJson(
    data: unknown,
    notebookId: string | null
  ): Promise<number> {
    const archive = data as Omit<Partial<NoteArchive>, 'format'> & {
      format?: string;
      notes?: NoteDto[];
      notebooks?: NotebookDto[];
    };
    if (archive.format === 'vuestra-notes' && archive.note) {
      await this.restoreArchive(archive as NoteArchive, notebookId);
      return 1;
    }
    if (archive.format === 'vuestra-notes-backup' && archive.notes) {
      return this.restoreBackup(archive.notes, archive.notebooks ?? []);
    }
    throw new Error('Unknown JSON format');
  }

  /** Single note with embedded files: re-uploads them and rewrites the IDs. */
  private async restoreArchive(
    archive: NoteArchive,
    notebookId: string | null
  ) {
    const source = archive.note;
    const type = (source.type ?? 'PAGE') as NoteType;
    const note = await this.actions.create(type, {
      name: source.name,
      content: source.content ?? '',
      tags: source.tags ?? [],
      notebookId,
      stay: true,
    });
    let body = source.body ?? null;
    for (const [oldId, asset] of Object.entries(archive.assets ?? {})) {
      const uploaded = await this.upload.mutateAsync({
        noteId: note.id,
        file: base64ToBlob(asset.data, asset.mimeType),
        fileName: oldId,
      });
      body = body?.split(oldId).join(uploaded.id) ?? null;
    }
    const restored = { ...note, content: source.content ?? null, body };
    await this.actions.update(note, {
      content: source.content ?? '',
      ...(body ? { body } : {}),
      plainText: plainText(source.content ?? '', bodyOf(restored)),
    });
  }

  /** Full backup (text only): recreates notebooks and notes. */
  private async restoreBackup(notes: NoteDto[], notebooks: NotebookDto[]) {
    const ids = new Map<string, string>();
    const pending = [...notebooks];
    // parents first
    for (let guard = 0; pending.length && guard < 50; guard++) {
      for (const notebook of pending.slice()) {
        if (
          notebook.parentId &&
          !ids.has(notebook.parentId) &&
          pending.some(n => n.id === notebook.parentId)
        ) {
          continue;
        }
        const created = await this.createNotebook.mutateAsync({
          name: notebook.name,
          color: notebook.color,
          icon: notebook.icon,
          orderIndex: notebook.orderIndex,
          parentId: notebook.parentId
            ? (ids.get(notebook.parentId) ?? null)
            : null,
        });
        ids.set(notebook.id, created.id);
        pending.splice(pending.indexOf(notebook), 1);
      }
    }
    let count = 0;
    for (const source of notes) {
      const body = bodyOf(source);
      const fallback =
        body?.kind === 'page' ? body : emptyPage(source.content ?? '');
      const note = await this.actions.create(
        (source.type ?? 'PAGE') as NoteType,
        {
          name: source.name,
          content:
            body?.kind === 'page'
              ? pageContent(fallback)
              : (source.content ?? ''),
          tags: source.tags ?? [],
          notebookId: source.notebookId
            ? (ids.get(source.notebookId) ?? null)
            : null,
          stay: true,
        }
      );
      if (source.body) {
        await this.actions.update(note, {
          body: source.body,
          plainText: plainText(source.content ?? '', body),
          ...(source.pinned ? { pinned: true } : {}),
        });
      }
      count++;
    }
    return count;
  }
}
