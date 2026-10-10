import { inject, Service } from '@angular/core';
import { injectMutation, QueryClient } from '@eam-js/core/http';
import { createId } from '@eam-js/components/ink';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { captureToNote, textToHtml } from '../model/capture';
import { pageBody, pageContent, plainText } from '../model/note-body';
import { DEFAULT_SCRATCH_HOURS, extractHashtags } from '../model/note-meta';
import { NotesActions } from './notes-actions';

export type CaptureTarget =
  | { kind: 'inbox' }
  | { kind: 'scratch'; hours?: number }
  | { kind: 'append'; noteId: string };

/**
 * Saves quickly captured thoughts as new notes or appends them to an
 * existing page note, without leaving the current context.
 */
@Service({ autoProvided: false })
export class CaptureService {
  private readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly queryClient = inject(QueryClient);
  private readonly changeMutation = injectMutation(() =>
    this.repository.changeNote()
  );

  /**
   * Saves captured text. For a new note, a short first line becomes the
   * title and `#hashtags` become tags; scratch notes expire after
   * `target.hours` or the default lifetime. Appending adds the text as a timestamped block to the
   * end of a page note and merges its hashtags into the note's tags.
   *
   * @param open whether to open a new note; appending never navigates
   * @returns the created or changed note, or `null` for blank text
   */
  async capture(text: string, target: CaptureTarget, open = false) {
    if (!text.trim()) {
      return null;
    }
    if (target.kind === 'append') {
      return this.append(text, target.noteId);
    }
    const captured = captureToNote(text);
    return this.actions.create('PAGE', {
      name: captured.name,
      content: captured.html,
      tags: captured.tags,
      notebookId: null,
      expiresInHours:
        target.kind === 'scratch'
          ? (target.hours ?? DEFAULT_SCRATCH_HOURS)
          : undefined,
      stay: !open,
    });
  }

  private async append(text: string, noteId: string) {
    const note = await this.queryClient.query(this.repository.note(noteId));
    if ((note.type ?? 'PAGE') !== 'PAGE') {
      throw new Error('Text can only be appended to page notes');
    }
    const body = pageBody(note);
    const stamp = new Date().toLocaleString();
    body.blocks.push({
      id: createId(),
      type: 'text',
      html: `<p><em>${stamp}</em></p>${textToHtml(text.trim())}`,
    });
    const content = pageContent(body);
    const tags = [...new Set([...(note.tags ?? []), ...extractHashtags(text)])];
    return this.changeMutation.mutateAsync({
      id: noteId,
      payload: {
        body: JSON.stringify(body),
        content,
        plainText: plainText(content, body),
        tags,
      },
    });
  }
}
