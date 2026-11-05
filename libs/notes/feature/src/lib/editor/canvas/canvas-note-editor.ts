import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import {
  CanvasChange,
  VpCanvasEditor,
  CanvasFileDrop,
  CanvasItem,
  CanvasViewport,
} from '@vuestra/pro/canvas';
import { createId } from '@vuestra/pro/ink';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { canvasDocument, fromCanvasDocument } from '../../model/note-body';
import { CanvasBody } from '../../model/note-body-format';
import { AssetUploader } from '../asset-uploader';
import { NoteEditorStore } from '../note-editor-store';
import { injectNoteLookup } from '../shared/inject-note-titles';
import { NoteLinkPicker, PickedNote } from '../shared/note-link-picker';

const MAX_IMAGE_SIZE = 480;

/** An infinite canvas for sketches, mind maps and freely arranged ideas. */
@Component({
  selector: 'canvas-note-editor',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    Tooltip,
    VpCanvasEditor,
    NoteLinkPicker,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <vp-canvas-editor
        class="absolute inset-0"
        linkIcon="description"
        [body]="document()"
        [canRedo]="store.canRedo()"
        [canUndo]="store.canUndo()"
        [linkTitle]="noteTitle"
        [resolveAsset]="resolveAsset"
        (canvasChange)="onChange($event)"
        (dropFiles)="addImages($event)"
        (openLink)="openNote($event)"
        (pasteImage)="addImages($event)"
        (redo)="store.redo()"
        (undo)="store.undo()"
        (viewportChange)="onViewport($event)"
      >
        <span class="bg-border mx-1 h-5 w-px"></span>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('blocks.insert-image')"
          [vxTooltip]="t('blocks.insert-image')"
          (click)="fileInput.click()"
        >
          <vx-icon size="s">image</vx-icon>
        </button>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('blocks.insert-link')"
          [vxTooltip]="t('blocks.insert-link')"
          (click)="picking.set(true)"
        >
          <vx-icon size="s">link</vx-icon>
        </button>
        @if (uploader.pending()) {
          <vx-icon class="text-muted-foreground animate-spin" size="s"
            >progress_activity</vx-icon
          >
        }
      </vp-canvas-editor>
      @if (picking()) {
        <note-link-picker
          class="absolute top-16 left-1/2 z-20 -translate-x-1/2"
          [excludeId]="store.id()"
          (cancelled)="picking.set(false)"
          (picked)="addNoteCard($event)"
        />
      }
      <input
        #fileInput
        accept="image/*"
        class="hidden"
        multiple
        type="file"
        (change)="onFileInput($any($event.target))"
      />
    </ng-container>
  `,
  host: {
    class: 'block overflow-hidden',
  },
})
export class CanvasNoteEditor {
  protected readonly store = inject(NoteEditorStore);
  protected readonly uploader = inject(AssetUploader);
  private readonly router = inject(Router);
  private readonly lookup = injectNoteLookup();
  private readonly editor = viewChild.required(VpCanvasEditor);

  protected readonly picking = signal(false);
  protected readonly body = computed(() => this.store.body() as CanvasBody);
  protected readonly document = computed(() => canvasDocument(this.body()));

  protected readonly resolveAsset = (assetId: string) =>
    this.uploader.url(assetId);
  protected readonly noteTitle = (noteId: string) => this.lookup.title(noteId);

  protected onChange(change: CanvasChange) {
    this.store.setBody(fromCanvasDocument(change.body), {
      group: change.group,
    });
  }

  protected onViewport(viewport: CanvasViewport) {
    this.store.replaceBody({ ...this.body(), viewport });
  }

  protected openNote(id: string) {
    this.router.navigate(['/notes/n', id]);
  }

  protected addNoteCard(picked: PickedNote) {
    this.picking.set(false);
    this.editor().insert([{ type: 'link', ref: picked.id, w: 260, h: 80 }]);
  }

  protected onFileInput(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.addImages({ files, ...this.editor().center() });
  }

  protected async addImages(drop: CanvasFileDrop) {
    let offset = 0;
    for (const file of drop.files.filter(f => f.type.startsWith('image/'))) {
      const [asset, size] = await Promise.all([
        this.uploader.upload(file, file.name || 'image.png'),
        imageSize(file),
      ]);
      if (!asset) {
        continue;
      }
      const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(size.w, size.h));
      const w = Math.round(size.w * scale);
      const h = Math.round(size.h * scale);
      this.addItems([
        {
          id: createId(),
          type: 'image',
          assetId: asset.id,
          x: drop.x - w / 2 + offset,
          y: drop.y - h / 2 + offset,
          w,
          h,
        },
      ]);
      offset += 24;
    }
  }

  private addItems(items: CanvasItem[]) {
    const document = this.document();
    this.store.setBody(
      fromCanvasDocument({ ...document, items: [...document.items, ...items] })
    );
  }
}

function imageSize(file: File): Promise<{ w: number; h: number }> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({ w: image.naturalWidth || 320, h: image.naturalHeight || 240 });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      resolve({ w: 320, h: 240 });
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}
