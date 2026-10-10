import { inject, Service, signal } from '@angular/core';
import { createId } from '@eam-js/components/ink';
import { LinkTrigger, RichText } from '@eam-js/notes/ui';
import { Recording } from '@eam-js/components/audio';
import { PageBlock, PageBody } from '../../model/note-body-format';
import { pageContent } from '../../model/note-body';
import { AssetUploader } from '../asset-uploader';
import { NoteEditorStore } from '../note-editor-store';
import { PickedNote } from '../shared/note-link-picker';
import { insertAfter } from './page-blocks';

interface LinkPickerState extends LinkTrigger {
  /** Text editor to insert an inline link into, or `null` for a note card. */
  target: RichText | null;
  afterId: string | null;
}

const EXTENSIONS: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
};

/**
 * Commands of the page editor that involve uploads, recordings and links.
 */
@Service({ autoProvided: false })
export class PageEditorController {
  private readonly store = inject(NoteEditorStore);
  private readonly uploader = inject(AssetUploader);

  readonly linkPicker = signal<LinkPickerState | null>(null);
  /** Block after which a recording is inserted ('' = end), `null` = idle. */
  readonly recordingAfter = signal<string | null>(null);
  readonly accept = signal('*');

  private fileInput: HTMLInputElement | null = null;
  private fileTarget: string | null = null;

  body(): PageBody {
    return this.store.body() as PageBody;
  }

  apply(body: PageBody, group?: string) {
    this.store.setBody(body, { content: pageContent(body), group });
  }

  setFileInput(input: HTMLInputElement) {
    this.fileInput = input;
  }

  chooseFiles(accept: string, afterId: string | null) {
    this.accept.set(accept);
    this.fileTarget = afterId;
    // let the accept attribute update before opening the dialog
    setTimeout(() => this.fileInput?.click());
  }

  onFileInput(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.addFiles(files, this.fileTarget);
  }

  /** Uploads files and inserts a fitting block for each. */
  async addFiles(files: File[], afterId: string | null) {
    let after = afterId;
    for (const file of files) {
      const asset = await this.uploader.upload(file, file.name || 'file');
      if (!asset) {
        continue;
      }
      const block = blockFor(file, asset.id);
      this.apply(insertAfter(this.body(), after, block));
      after = block.id;
    }
  }

  async saveRecording(recording: Recording) {
    const after = this.recordingAfter() || null;
    this.recordingAfter.set(null);
    const type = recording.blob.type.split(';')[0];
    const now = new Date();
    const fileName = `recording-${now.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${
      EXTENSIONS[type] ?? 'webm'
    }`;
    const asset = await this.uploader.upload(recording.blob, fileName);
    if (!asset) {
      return;
    }
    this.apply(
      insertAfter(this.body(), after, {
        id: createId(),
        type: 'audio',
        assetId: asset.id,
        title: now.toLocaleString(),
        duration: recording.duration,
        markers: recording.markers,
      })
    );
  }

  openLinkPicker(trigger: LinkTrigger, target: RichText) {
    this.linkPicker.set({ ...trigger, target, afterId: null });
  }

  openBlockLinkPicker(
    afterId: string | null,
    anchor: { left: number; top: number }
  ) {
    this.linkPicker.set({ ...anchor, target: null, afterId });
  }

  pickLink(picked: PickedNote) {
    const state = this.linkPicker();
    this.linkPicker.set(null);
    if (!state) {
      return;
    }
    if (state.target) {
      state.target.insertNoteLink(picked.id, picked.title);
    } else {
      this.apply(
        insertAfter(this.body(), state.afterId, {
          id: createId(),
          type: 'note-ref',
          noteLink: picked.id,
        })
      );
    }
  }

  cancelLink() {
    this.linkPicker()?.target?.cancelNoteLink();
    this.linkPicker.set(null);
  }
}

function blockFor(file: File, assetId: string): PageBlock {
  const id = createId();
  if (file.type.startsWith('image/')) {
    return { id, type: 'image', assetId, caption: '', width: 100 };
  }
  if (file.type.startsWith('audio/')) {
    return {
      id,
      type: 'audio',
      assetId,
      title: file.name,
      duration: 0,
      markers: [],
    };
  }
  return {
    id,
    type: 'file',
    assetId,
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
  };
}
