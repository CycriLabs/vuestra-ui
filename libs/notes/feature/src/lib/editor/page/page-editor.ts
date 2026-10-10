import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
} from '@angular/cdk/drag-drop';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { Tooltip } from '@eam-js/components/tooltip';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AudioRecorder } from '@eam-js/components/audio';
import { InkTool, InkToolbar } from '@eam-js/components/ink';
import { RichText } from '@eam-js/notes/ui';
import { InkBlock, PageBlock, PageBody } from '../../model/note-body-format';
import { NoteTitle } from '../header/note-title';
import { TagEditor } from '../header/tag-editor';
import { AssetUploader } from '../asset-uploader';
import { NoteEditorStore } from '../note-editor-store';
import { NoteLinkPicker } from '../shared/note-link-picker';
import { InkBlockView } from './ink-block-view';
import {
  AudioBlockView,
  FileBlockView,
  ImageBlockView,
  NoteRefBlockView,
} from './media-blocks';
import {
  duplicateBlock,
  inkBlock,
  insertAfter,
  moveBlock,
  removeBlock,
  textBlock,
  updateBlock,
} from './page-blocks';
import { PageEditorController } from './page-editor-controller';
import { PAGE_EDITOR_TEMPLATE } from './page-editor.template';

type InsertType = 'text' | 'ink' | 'image' | 'audio' | 'file' | 'link';

const INSERTS: { type: InsertType; icon: string }[] = [
  { type: 'text', icon: 'notes' },
  { type: 'ink', icon: 'draw' },
  { type: 'image', icon: 'image' },
  { type: 'audio', icon: 'mic' },
  { type: 'file', icon: 'attach_file' },
  { type: 'link', icon: 'link' },
];

const TOOLS: InkTool[] = ['select', 'pen', 'highlighter', 'eraser'];

/**
 * A page of blocks: rich text, handwriting, images, recordings, files and
 * links to other notes, freely mixed and reorderable.
 */
@Component({
  selector: 'page-editor',
  imports: [
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    TranslocoDirective,
    Button,
    Icon,
    MenuImports,
    Tooltip,
    AudioRecorder,
    InkToolbar,
    RichText,
    NoteTitle,
    TagEditor,
    NoteLinkPicker,
    InkBlockView,
    AudioBlockView,
    FileBlockView,
    ImageBlockView,
    NoteRefBlockView,
  ],
  template: PAGE_EDITOR_TEMPLATE,
  providers: [PageEditorController],
  host: {
    class: 'block',
  },
})
export class PageEditor {
  protected readonly store = inject(NoteEditorStore);
  protected readonly uploader = inject(AssetUploader);
  protected readonly controller = inject(PageEditorController);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly texts = viewChildren(RichText);
  private readonly title = viewChild.required(NoteTitle);
  private readonly fileInput =
    viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly inserts = INSERTS;
  protected readonly tools = TOOLS;
  protected readonly tool = signal<InkTool>('select');
  protected readonly activeBlock = signal<string | null>(null);

  protected readonly blocks = computed<PageBlock[]>(
    () => (this.store.body() as PageBody | null)?.blocks ?? []
  );

  constructor() {
    afterNextRender(() => {
      this.controller.setFileInput(this.fileInput().nativeElement);
    });
  }

  protected onText(id: string, html: string) {
    this.controller.apply(
      updateBlock(this.controller.body(), id, { html }),
      `text:${id}`
    );
  }

  protected onInk(block: InkBlock, group?: string) {
    this.controller.apply(
      updateBlock(this.controller.body(), block.id, block),
      group
    );
  }

  protected change(id: string, change: Partial<PageBlock>) {
    this.controller.apply(updateBlock(this.controller.body(), id, change));
  }

  protected insert(type: InsertType, afterId = this.activeBlock()) {
    const body = this.controller.body();
    switch (type) {
      case 'text': {
        const block = textBlock();
        this.controller.apply(insertAfter(body, afterId, block));
        this.focusText(block.id, 'start');
        break;
      }
      case 'ink': {
        this.controller.apply(insertAfter(body, afterId, inkBlock()));
        this.tool.set('pen');
        break;
      }
      case 'image':
        this.controller.chooseFiles('image/*', afterId);
        break;
      case 'file':
        this.controller.chooseFiles('*', afterId);
        break;
      case 'audio':
        this.controller.recordingAfter.set(afterId ?? '');
        break;
      case 'link': {
        const rect = this.host.nativeElement.getBoundingClientRect();
        this.controller.openBlockLinkPicker(afterId, {
          left: rect.left + rect.width / 2 - 160,
          top: rect.top + 60,
        });
        break;
      }
    }
  }

  protected move(from: number, to: number) {
    this.controller.apply(moveBlock(this.controller.body(), from, to));
  }

  protected duplicate(id: string) {
    this.controller.apply(duplicateBlock(this.controller.body(), id));
  }

  protected remove(id: string) {
    this.controller.apply(removeBlock(this.controller.body(), id));
  }

  protected onReorder(event: CdkDragDrop<unknown>) {
    if (event.previousIndex !== event.currentIndex) {
      this.move(event.previousIndex, event.currentIndex);
    }
  }

  protected removeEmpty(id: string) {
    const blocks = this.blocks();
    const index = blocks.findIndex(block => block.id === id);
    if (blocks.length <= 1 || index < 0) {
      return;
    }
    const previous = blocks
      .slice(0, index)
      .reverse()
      .find(block => block.type === 'text');
    this.remove(id);
    if (previous) {
      this.focusText(previous.id, 'end');
    }
  }

  protected leave(id: string, direction: 'up' | 'down') {
    const texts = this.blocks().filter(block => block.type === 'text');
    const index = texts.findIndex(block => block.id === id);
    const target = texts[direction === 'up' ? index - 1 : index + 1];
    if (target) {
      this.focusText(target.id, direction === 'up' ? 'end' : 'start');
    } else if (direction === 'up') {
      this.title().focus();
    }
  }

  protected focusFirstText() {
    const first = this.blocks().find(block => block.type === 'text');
    if (first) {
      this.focusText(first.id, 'start');
    } else {
      this.insert('text', null);
    }
  }

  protected openNote(id: string) {
    this.router.navigate(['/notes/n', id]);
  }

  /** Clicking below the content continues writing; a stylus starts drawing. */
  protected onTailPointer(event: PointerEvent) {
    if (event.pointerType === 'pen') {
      event.preventDefault();
      const last = this.blocks().at(-1);
      if (last?.type !== 'ink') {
        this.controller.apply(
          insertAfter(this.controller.body(), null, inkBlock())
        );
      }
      this.tool.set('pen');
    }
  }

  protected onTailClick() {
    const last = this.blocks().at(-1);
    if (last?.type === 'text') {
      this.focusText(last.id, 'end');
    } else {
      this.insert('text', null);
    }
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
      this.controller.addFiles(files, this.activeBlock());
    }
  }

  protected onPaste(event: ClipboardEvent) {
    const target = event.target as HTMLElement;
    if (target.closest('.ql-editor') || isTypingInForm(event)) {
      return;
    }
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length) {
      event.preventDefault();
      this.controller.addFiles(files, this.activeBlock());
    }
  }

  private focusText(id: string, position: 'start' | 'end') {
    // the block may only just have been added
    setTimeout(() =>
      this.texts()
        .find(text => text.key() === id)
        ?.focus(position)
    );
  }
}
